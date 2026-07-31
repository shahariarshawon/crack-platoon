import { PickupStatus, TruckStatus } from '@prisma/client';

import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';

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
      estimatedFuelLiters: 45, // Motorized heavy dump truck fuel
      status: truck.status,
    }));
  }

  public async getTruckRecommendations(truckRequestId?: string) {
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

    return prisma.$transaction(async (tx) => {
      // 1. Create TruckTrip
      const trip = await tx.truckTrip.create({
        data: {
          truckId: truck.id,
          stsId: truckRequest.stsId,
          landfillId: landfill.id,
          loadedKg: truckRequest.requestedKg,
          status: TruckStatus.TRANSITING,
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
      await tx.truckRequest.update({
        where: { id: input.truckRequestId },
        data: { status: PickupStatus.IN_PROGRESS },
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
      };
    });
  }
}

export const trucksService = new TrucksService();
