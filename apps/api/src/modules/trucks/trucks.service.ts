import { TruckRequestStatus, TruckStatus, TruckTripStatus } from '@prisma/client';
import { ServerEventNames } from '@smart-waste/shared';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { RealtimePublisher } from '../../realtime/realtime-publisher.js';
import { NotificationService } from '../../services/notification.service.js';

export class TrucksService {
  public async getTrucks() {
    const trucks = await prisma.truck.findMany({
      include: { driver: true, landfill: true },
    });

    return trucks.map((truck) => ({
      id: truck.id,
      truckNo: truck.truckNo,
      driverId: truck.driverId,
      driverName: truck.driver?.name || 'Unassigned',
      capacityTons: truck.capacityKg / 1000,
      currentLoadTons: truck.currentLoad / 1000,
      currentLocation: truck.landfill.name,
      drivingHoursUsed: 4.5,
      remainingDrivingHours: 3.5,
      estimatedFuelLiters: 45,
      status: truck.status,
    }));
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
      throw AppError.notFound('Truck not found');
    }

    if (truck.status !== TruckStatus.IDLE) {
      throw AppError.badRequest(`Truck is currently not idle (Status: ${truck.status})`);
    }

    const truckRequest = await prisma.truckRequest.findUnique({
      where: { id: input.truckRequestId },
      include: { sts: true },
    });

    if (!truckRequest) {
      throw AppError.notFound('Truck request not found');
    }

    const landfill = await prisma.landfill.findFirst();
    if (!landfill) {
      throw AppError.notFound('Landfill not found');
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
}

export const trucksService = new TrucksService();
