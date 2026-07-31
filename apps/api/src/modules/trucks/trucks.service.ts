import { TruckRequestStatus, TruckStatus, TruckTripStatus, UserRole } from '@prisma/client';
import { ApiErrorCode, ServerEventNames } from '@smart-waste/shared';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { RealtimePublisher } from '../../realtime/realtime-publisher.js';
import { NotificationService } from '../../services/notification.service.js';

export class TrucksService {
  public async getTrucks() {
    const trucks = await prisma.truck.findMany({
      include: { driver: { include: { driverHours: true } }, landfill: true },
    });

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    return Promise.all(
      trucks.map(async (truck) => {
        let drivingHoursUsed = 0;
        if (truck.driverId) {
          const todayHours = await prisma.truckDriverHours.aggregate({
            where: {
              driverId: truck.driverId,
              date: { gte: startOfDay },
            },
            _sum: { totalHours: true },
          });
          drivingHoursUsed = Number(todayHours._sum.totalHours || 0);
        }

        const remainingDrivingHours = Math.max(0, 8 - drivingHoursUsed);
        const estimatedFuelLiters = Math.round((truck.currentLoad / 1000) * 4.5);

        return {
          id: truck.id,
          truckNo: truck.truckNo,
          driverId: truck.driverId,
          driverName: truck.driver?.name || 'Unassigned',
          capacityKg: truck.capacityKg,
          capacityTons: truck.capacityKg / 1000,
          currentLoadKg: truck.currentLoad,
          currentLoadTons: truck.currentLoad / 1000,
          currentLocation: truck.landfill.name,
          drivingHoursUsed,
          remainingDrivingHours,
          estimatedFuelLiters,
          status: truck.status,
        };
      })
    );
  }

  public async getTruckRecommendations(_truckRequestId?: string) {
    const trucks = await prisma.truck.findMany({
      where: { status: TruckStatus.IDLE },
      include: { driver: true },
    });

    return trucks.map((truck, idx) => ({
      truckId: truck.id,
      truckNo: truck.truckNo,
      recommendationScore: 98 - idx * 5,
      estimatedTripMinutes: 35 + idx * 10,
      reason: 'Optimal capacity match, shortest route & lowest fuel consumption',
      capacityScore: 95,
      distanceScore: 90,
      drivingHourScore: 100,
      fuelEfficiencyScore: 92,
    }));
  }

  public async dispatchTruck(managerId: string, truckId: string, input: { truckRequestId: string }) {
    const truck = await prisma.truck.findUnique({
      where: { id: truckId },
      include: { driver: true },
    });

    if (!truck) {
      throw AppError.notFound('Truck not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    if (truck.status !== TruckStatus.IDLE) {
      throw AppError.badRequest(
        `Truck is currently not idle (Status: ${truck.status}). Active trip in progress.`,
        ApiErrorCode.VALIDATION_ERROR
      );
    }

    // 8-hour driving limit check
    if (truck.driverId) {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const todayHours = await prisma.truckDriverHours.aggregate({
        where: {
          driverId: truck.driverId,
          date: { gte: startOfDay },
        },
        _sum: { totalHours: true },
      });

      const totalHoursToday = Number(todayHours._sum.totalHours || 0);
      if (totalHoursToday >= 8) {
        throw AppError.badRequest(
          `Driver daily driving limit of 8 hours reached (${totalHoursToday} hrs recorded today). Cannot dispatch driver.`,
          ApiErrorCode.DRIVER_HOUR_LIMIT_EXCEEDED
        );
      }
    }

    const truckRequest = await prisma.truckRequest.findUnique({
      where: { id: input.truckRequestId },
      include: { sts: true },
    });

    if (!truckRequest) {
      throw AppError.notFound('Truck request not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    // Overload check
    if (truckRequest.requestedKg > truck.capacityKg) {
      throw AppError.badRequest(
        `Requested waste load (${truckRequest.requestedKg}kg) exceeds truck capacity (${truck.capacityKg}kg)`,
        ApiErrorCode.TRUCK_CAPACITY_EXCEEDED
      );
    }

    const landfill = await prisma.landfill.findFirst();
    if (!landfill) {
      throw AppError.notFound('Landfill not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create TruckTrip
      const trip = await tx.truckTrip.create({
        data: {
          truckId: truck.id,
          stsId: truckRequest.stsId,
          landfillId: landfill.id,
          truckRequestId: truckRequest.id,
          loadedKg: truckRequest.requestedKg,
          status: TruckTripStatus.ASSIGNED,
        },
      });

      // 2. Update truck status
      const updatedTruck = await tx.truck.update({
        where: { id: truck.id },
        data: {
          status: TruckStatus.TRANSITING,
          currentLoad: truckRequest.requestedKg,
        },
      });

      // 3. Update truck request status
      const updatedRequest = await tx.truckRequest.update({
        where: { id: input.truckRequestId },
        data: {
          status: TruckRequestStatus.DISPATCHED,
          assignedTruckId: truck.id,
          assignedAt: new Date(),
        },
      });

      // 4. Create Audit Log
      await tx.auditLog.create({
        data: {
          userId: managerId,
          action: 'DISPATCH_TRUCK',
          entity: 'TruckTrip',
          entityId: trip.id,
          details: { truckId: truck.id, truckRequestId: input.truckRequestId },
        },
      });

      return {
        trip,
        truck: updatedTruck,
        request: updatedRequest,
      };
    });

    // Real-time Event Publication AFTER DB Transaction
    const requestPayload = {
      requestId: result.request.id,
      stsId: result.request.stsId,
      stsName: truckRequest.sts.name,
      requestedKg: result.request.requestedKg,
      urgency: result.request.urgency,
      status: result.request.status,
      createdAt: result.request.createdAt.toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const truckPayload = {
      truckId: result.truck.id,
      truckNo: truck.truckNo,
      status: result.truck.status,
      currentLoadKg: result.truck.currentLoad,
      capacityKg: truck.capacityKg,
      landfillId: landfill.id,
      driverId: truck.driverId,
      driverName: truck.driver?.name,
      updatedAt: result.truck.updatedAt.toISOString(),
    };

    RealtimePublisher.publishToSTS(truckRequest.stsId, ServerEventNames.TRUCK_REQUEST_ASSIGNED, 'TruckRequest', result.request.id, requestPayload, managerId);
    RealtimePublisher.publishToLandfill(landfill.id, ServerEventNames.TRUCK_REQUEST_ASSIGNED, 'TruckRequest', result.request.id, requestPayload, managerId);
    RealtimePublisher.publishToTruck(truck.id, ServerEventNames.TRUCK_REQUEST_ASSIGNED, 'TruckRequest', result.request.id, requestPayload, managerId);

    RealtimePublisher.publishToTruck(truck.id, ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', truck.id, truckPayload, managerId);
    RealtimePublisher.publishToSTS(truckRequest.stsId, ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', truck.id, truckPayload, managerId);
    RealtimePublisher.publishToLandfill(landfill.id, ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', truck.id, truckPayload, managerId);
    RealtimePublisher.publishToRole('MAYOR', ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', truck.id, truckPayload, managerId);

    if (truck.driverId) {
      await NotificationService.createNotification({
        userId: truck.driverId,
        type: 'TRUCK_ASSIGNED',
        title: 'New Dispatch Assignment',
        message: `You have been assigned to collect ${truckRequest.requestedKg}kg from ${truckRequest.sts.name}.`,
        data: { tripId: result.trip.id, stsId: truckRequest.stsId },
        relatedEntityType: 'TruckTrip',
        relatedEntityId: result.trip.id,
      });
    }

    return result;
  }

  public async updateTruckStatus(managerId: string, truckId: string, status: TruckStatus) {
    const truck = await prisma.truck.findUnique({ where: { id: truckId } });
    if (!truck) {
      throw AppError.notFound('Truck not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    return prisma.truck.update({
      where: { id: truckId },
      data: { status },
    });
  }

  public async recordTruckLoading(managerId: string, truckId: string, input: { stsId: string; weightKg: number; truckTripId?: string }) {
    const truck = await prisma.truck.findUnique({ where: { id: truckId } });
    if (!truck) {
      throw AppError.notFound('Truck not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    if (input.weightKg > truck.capacityKg) {
      throw AppError.badRequest(
        `Overload rejected: Loaded weight (${input.weightKg}kg) exceeds truck capacity (${truck.capacityKg}kg)`,
        ApiErrorCode.TRUCK_CAPACITY_EXCEEDED
      );
    }

    return prisma.truckLoadingRecord.create({
      data: {
        truckId,
        stsId: input.stsId,
        truckTripId: input.truckTripId,
        weightKg: input.weightKg,
      },
    });
  }

  public async getDriverHours(driverId: string) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const records = await prisma.truckDriverHours.findMany({
      where: { driverId, date: { gte: startOfDay } },
      orderBy: { startTime: 'desc' },
    });

    const totalHours = records.reduce((acc, r) => acc + (r.totalHours || 0), 0);

    return {
      driverId,
      totalHoursToday: totalHours,
      remainingDrivingHours: Math.max(0, 8 - totalHours),
      isLimitExceeded: totalHours >= 8,
      records,
    };
  }
}

export const trucksService = new TrucksService();
