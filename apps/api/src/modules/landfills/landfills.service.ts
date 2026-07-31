import { TruckStatus, TruckTripStatus } from '@prisma/client';
import { ApiErrorCode, ServerEventNames } from '@smart-waste/shared';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { RealtimePublisher } from '../../realtime/realtime-publisher.js';

export class LandfillsService {
  public async receiveTruck(
    managerId: string,
    landfillId: string,
    input: { truckTripId?: string; actualReceivedAmount: number; note?: string },
  ) {
    const trip = await prisma.truckTrip.findFirst({
      where: input.truckTripId
        ? { id: input.truckTripId }
        : {
            landfillId,
            status: { in: [TruckTripStatus.RETURNING_TO_LANDFILL, TruckTripStatus.AT_LANDFILL, TruckTripStatus.UNLOADING, TruckTripStatus.ASSIGNED] },
          },
      include: { truck: true, sts: true, landfill: true },
    });

    if (!trip) {
      throw AppError.notFound('Active truck trip not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    if (trip.status === TruckTripStatus.COMPLETED) {
      throw AppError.conflict(
        'Duplicate receiving prevented: This truck trip has already been completed.',
        ApiErrorCode.DUPLICATE_RESOURCE
      );
    }

    const stsWeight = trip.loadedKg;
    const discrepancyKg = Math.abs(stsWeight - input.actualReceivedAmount);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Landfill Waste Entry
      const entry = await tx.landfillWasteEntry.create({
        data: {
          landfillId: trip.landfillId,
          truckId: trip.truckId,
          truckTripId: trip.id,
          grossWeight: input.actualReceivedAmount + 5000,
          netWeight: input.actualReceivedAmount,
        },
      });

      // 2. Complete Truck Trip
      const updatedTrip = await tx.truckTrip.update({
        where: { id: trip.id },
        data: {
          unloadedKg: input.actualReceivedAmount,
          arrivalTime: new Date(),
          status: TruckTripStatus.COMPLETED,
        },
      });

      // 3. Reset Truck load & set status to IDLE
      const updatedTruck = await tx.truck.update({
        where: { id: trip.truckId },
        data: {
          currentLoad: 0,
          status: TruckStatus.IDLE,
        },
      });

      // 4. Update Landfill total waste
      const updatedLandfill = await tx.landfill.update({
        where: { id: trip.landfillId },
        data: {
          currentWaste: { increment: input.actualReceivedAmount },
        },
      });

      // 5. Deduct waste from STS current waste
      const updatedSts = await tx.sTS.update({
        where: { id: trip.stsId },
        data: {
          currentWaste: { decrement: stsWeight },
        },
      });

      // 6. Record driver hours (Approx 1.5 hours per trip)
      if (trip.truck.driverId) {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        await tx.truckDriverHours.create({
          data: {
            driverId: trip.truck.driverId,
            date: startOfDay,
            startTime: trip.createdAt,
            endTime: new Date(),
            totalHours: 1.5,
          },
        });
      }

      // 7. Record Discrepancy if difference > 50kg
      if (discrepancyKg > 50) {
        await tx.wasteDiscrepancy.create({
          data: {
            location: trip.landfill.name,
            reportedKg: stsWeight,
            verifiedKg: input.actualReceivedAmount,
            discrepancyKg,
            type: 'WEIGHT_MISMATCH',
            notes: input.note || `Discrepancy of ${discrepancyKg}kg observed at Landfill receiving`,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: managerId,
          action: 'RECEIVE_TRUCK_AT_LANDFILL',
          entity: 'LandfillWasteEntry',
          entityId: entry.id,
          details: { stsWeight, landfillWeight: input.actualReceivedAmount },
        },
      });

      return {
        entry,
        trip: updatedTrip,
        truck: updatedTruck,
        sts: updatedSts,
        landfill: updatedLandfill,
        discrepancyKg,
      };
    });

    // Real-time Event Publication AFTER DB Transaction
    const truckPayload = {
      truckId: result.truck.id,
      truckNo: trip.truck.truckNo,
      status: result.truck.status,
      currentLoadKg: 0,
      capacityKg: trip.truck.capacityKg,
      landfillId: trip.landfillId,
      updatedAt: result.truck.updatedAt.toISOString(),
    };

    const stsFullness = Math.min(100, Math.round((result.sts.currentWaste / result.sts.capacityKg) * 100));
    const stsCapacityPayload = {
      stsId: result.sts.id,
      name: result.sts.name,
      code: result.sts.code,
      areaId: result.sts.areaId,
      currentWasteKg: result.sts.currentWaste,
      capacityKg: result.sts.capacityKg,
      availableCapacityKg: Math.max(0, result.sts.capacityKg - result.sts.currentWaste),
      fullnessPercentage: stsFullness,
      status: (stsFullness >= 85 ? 'NEAR_FULL' : stsFullness >= 70 ? 'WARNING' : 'NORMAL') as any,
      updatedAt: result.sts.updatedAt.toISOString(),
    };

    RealtimePublisher.publishToTruck(result.truck.id, ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', result.truck.id, truckPayload, managerId);
    RealtimePublisher.publishToLandfill(trip.landfillId, ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', result.truck.id, truckPayload, managerId);
    RealtimePublisher.publishToSTS(trip.stsId, ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', result.truck.id, truckPayload, managerId);
    RealtimePublisher.publishToRole('MAYOR', ServerEventNames.TRUCK_STATUS_UPDATED, 'Truck', result.truck.id, truckPayload, managerId);

    // Update STS capacity
    RealtimePublisher.publishToSTS(trip.stsId, ServerEventNames.STS_CAPACITY_UPDATED, 'STS', result.sts.id, stsCapacityPayload, managerId);
    RealtimePublisher.publishToArea(result.sts.areaId, ServerEventNames.STS_CAPACITY_UPDATED, 'STS', result.sts.id, stsCapacityPayload, managerId);

    // Complete truck request
    RealtimePublisher.publishToSTS(trip.stsId, ServerEventNames.TRUCK_REQUEST_COMPLETED, 'TruckTrip', result.trip.id, {
      tripId: result.trip.id,
      truckId: result.truck.id,
      landfillId: trip.landfillId,
      unloadedKg: input.actualReceivedAmount,
      updatedAt: new Date().toISOString(),
    }, managerId);

    return result;
  }

  public async getReceivingHistory(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { landfill: true },
    });

    const landfillId = user?.landfillId || (await prisma.landfill.findFirst())?.id;
    if (!landfillId) return [];

    return prisma.landfillWasteEntry.findMany({
      where: { landfillId },
      include: { truck: { include: { driver: true } }, landfill: true },
      orderBy: { enteredAt: 'desc' },
      take: 50,
    });
  }
}

export const landfillsService = new LandfillsService();
