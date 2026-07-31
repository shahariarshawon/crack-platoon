import { PickupStatus, VanStatus, VanTripStatus } from '@prisma/client';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { ApiErrorCode } from '@smart-waste/shared';

export class VansService {
  public async getCurrentLoad(driverId: string) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: { include: { area: true, sts: true } } },
    });

    if (!driver || !driver.assignedVan) {
      throw AppError.notFound('No assigned pedal-powered van found for this driver', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const van = driver.assignedVan;
    const remainingCapacity = Math.max(0, van.maxLoadKg - van.currentLoad);

    return {
      id: van.id,
      vanNo: van.vanNo,
      driverId: driver.id,
      driverName: driver.name,
      areaId: van.areaId,
      areaName: van.area.name,
      stsId: van.stsId,
      stsName: van.sts.name,
      maxLoadKg: van.maxLoadKg,
      currentLoadKg: van.currentLoad,
      remainingCapacityKg: remainingCapacity,
      todayCompletedTrips: van.tripCount,
      maxTripsPerDay: 2,
      vanStatus: van.status,
    };
  }

  public async getPendingRequests(driverId: string) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver?.assignedVan) {
      return [];
    }

    return prisma.pickupRequest.findMany({
      where: {
        house: { areaId: driver.assignedVan.areaId },
        status: { in: [PickupStatus.PENDING, PickupStatus.ACCEPTED, PickupStatus.IN_PROGRESS] },
      },
      include: { house: { include: { qrCode: true } }, requester: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async getTrips(driverId: string) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver?.assignedVan) {
      return [];
    }

    return prisma.vanTrip.findMany({
      where: { vanId: driver.assignedVan.id },
      include: { sts: true, verifications: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async startTrip(driverId: string) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver || !driver.assignedVan) {
      throw AppError.notFound('No assigned pedal-powered van found for driver', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const van = driver.assignedVan;

    // Enforce 2 trips per day limit for pedal van drivers
    if (van.tripCount >= 2) {
      throw AppError.badRequest(
        'Maximum 2 trips per day allowed for pedal van drivers',
        ApiErrorCode.VAN_TRIP_LIMIT_REACHED
      );
    }

    // Check if an active trip already exists
    const activeTrip = await prisma.vanTrip.findFirst({
      where: {
        vanId: van.id,
        status: { in: [VanTripStatus.STARTED, VanTripStatus.MOVING_TO_HOUSE, VanTripStatus.COLLECTING, VanTripStatus.RETURNING_TO_STS] },
      },
    });

    if (activeTrip) {
      return activeTrip;
    }

    const trip = await prisma.$transaction(async (tx) => {
      const newTrip = await tx.vanTrip.create({
        data: {
          vanId: van.id,
          stsId: van.stsId,
          status: VanTripStatus.COLLECTING,
        },
      });

      await tx.manualVan.update({
        where: { id: van.id },
        data: { status: VanStatus.COLLECTING },
      });

      return newTrip;
    });

    return trip;
  }

  public async getCurrentTrip(driverId: string) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver || !driver.assignedVan) {
      return null;
    }

    return prisma.vanTrip.findFirst({
      where: {
        vanId: driver.assignedVan.id,
        status: { in: [VanTripStatus.STARTED, VanTripStatus.MOVING_TO_HOUSE, VanTripStatus.COLLECTING, VanTripStatus.RETURNING_TO_STS, VanTripStatus.WAITING_STS_VERIFICATION] },
      },
      include: { sts: true, vanPickups: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async updateVanStatus(driverId: string, status: VanStatus) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver || !driver.assignedVan) {
      throw AppError.notFound('No assigned pedal-powered van found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    return prisma.manualVan.update({
      where: { id: driver.assignedVan.id },
      data: { status },
    });
  }

  public async updateVanLoad(driverId: string, additionalKg: number) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver || !driver.assignedVan) {
      throw AppError.notFound('No assigned pedal-powered van found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const van = driver.assignedVan;
    const newTotal = van.currentLoad + additionalKg;

    if (newTotal > van.maxLoadKg) {
      throw AppError.badRequest(
        `Van capacity exceeded! Current load: ${van.currentLoad}kg, New total: ${newTotal}kg, Max allowed: ${van.maxLoadKg}kg`,
        ApiErrorCode.VAN_CAPACITY_EXCEEDED
      );
    }

    return prisma.manualVan.update({
      where: { id: van.id },
      data: {
        currentLoad: newTotal,
        status: newTotal >= van.maxLoadKg ? VanStatus.FULL : VanStatus.COLLECTING,
      },
    });
  }
}

export const vansService = new VansService();
