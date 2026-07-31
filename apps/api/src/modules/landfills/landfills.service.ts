import { TruckStatus } from '@prisma/client';

import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';

export class LandfillsService {
  public async receiveTruck(
    managerId: string,
    landfillId: string,
    input: { truckTripId?: string; actualReceivedAmount: number; note?: string },
  ) {
    const trip = await prisma.truckTrip.findFirst({
      where: input.truckTripId
        ? { id: input.truckTripId }
        : { landfillId, status: TruckStatus.TRANSITING },
      include: { truck: true, sts: true, landfill: true },
    });

    if (!trip) {
      throw AppError.notFound('Active truck trip not found');
    }

    const stsWeight = trip.loadedKg;
    const discrepancyKg = Math.abs(stsWeight - input.actualReceivedAmount);

    return prisma.$transaction(async (tx) => {
      // 1. Create Landfill Waste Entry
      const entry = await tx.landfillWasteEntry.create({
        data: {
          landfillId: trip.landfillId,
          truckId: trip.truckId,
          grossWeight: input.actualReceivedAmount + 5000, // Gross weight (truck + waste)
          netWeight: input.actualReceivedAmount,
        },
      });

      // 2. Complete Truck Trip
      const updatedTrip = await tx.truckTrip.update({
        where: { id: trip.id },
        data: {
          unloadedKg: input.actualReceivedAmount,
          arrivalTime: new Date(),
          status: TruckStatus.UNLOADING,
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
      await tx.sTS.update({
        where: { id: trip.stsId },
        data: {
          currentWaste: { decrement: stsWeight },
        },
      });

      // 6. Record Discrepancy if difference > 50kg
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
        landfill: updatedLandfill,
        discrepancyKg,
      };
    });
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
