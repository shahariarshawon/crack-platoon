import { PickupStatus, VanStatus } from '@prisma/client';

import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';

export class VansService {
  public async getCurrentLoad(driverId: string) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: { include: { area: true, sts: true } } },
    });

    if (!driver || !driver.assignedVan) {
      throw AppError.notFound('No assigned pedal-powered van found for this driver');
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
}

export const vansService = new VansService();
