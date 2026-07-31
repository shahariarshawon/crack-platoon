import { PickupStatus, VanStatus } from '@prisma/client';

import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';

export class STSService {
  public async getOverview(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { sts: true },
    });

    const sts = user?.sts || (await prisma.sTS.findFirst());
    if (!sts) {
      throw AppError.notFound('No STS station found');
    }

    const fullness = Math.min(100, Math.round((sts.currentWaste / sts.capacityKg) * 100));

    return {
      id: sts.id,
      name: sts.name,
      code: sts.code,
      areaId: sts.areaId,
      capacityKg: sts.capacityKg,
      currentWasteKg: sts.currentWaste,
      capacityTons: sts.capacityKg / 1000,
      currentWasteTons: sts.currentWaste / 1000,
      availableCapacityTons: (sts.capacityKg - sts.currentWaste) / 1000,
      fullnessPercentage: fullness,
    };
  }

  public async getIncomingVans(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { sts: true },
    });

    const stsId = user?.stsId || (await prisma.sTS.findFirst())?.id;
    if (!stsId) return [];

    return prisma.manualVan.findMany({
      where: { stsId, currentLoad: { gt: 0 } },
      include: { driver: true, area: true },
    });
  }

  public async verifyVanWaste(
    managerId: string,
    input: { vanTripId?: string; vanId?: string; actualReceivedAmount: number; note?: string },
  ) {
    const manager = await prisma.user.findUnique({
      where: { id: managerId },
      include: { sts: true },
    });

    const sts = manager?.sts || (await prisma.sTS.findFirst());
    if (!sts) {
      throw AppError.notFound('STS station not found');
    }

    const van = await prisma.manualVan.findFirst({
      where: input.vanId ? { id: input.vanId } : { stsId: sts.id, currentLoad: { gt: 0 } },
      include: { driver: true },
    });

    if (!van) {
      throw AppError.notFound('Van not found or has zero current load');
    }

    const reportedAmount = van.currentLoad;
    const discrepancyKg = Math.abs(reportedAmount - input.actualReceivedAmount);

    return prisma.$transaction(async (tx) => {
      // 1. Create STS waste entry
      const entry = await tx.sTSWasteEntry.create({
        data: {
          stsId: sts.id,
          vanId: van.id,
          weightKg: input.actualReceivedAmount,
          verifiedById: managerId,
        },
      });

      // 2. Reset van current load & increment trip count
      const updatedVan = await tx.manualVan.update({
        where: { id: van.id },
        data: {
          currentLoad: 0,
          tripCount: { increment: 1 },
          status: VanStatus.IDLE,
        },
      });

      // 3. Update STS current waste
      const updatedSts = await tx.sTS.update({
        where: { id: sts.id },
        data: {
          currentWaste: { increment: input.actualReceivedAmount },
        },
      });

      // 4. Create WasteDiscrepancy record if discrepancy > 20kg
      if (discrepancyKg > 20) {
        await tx.wasteDiscrepancy.create({
          data: {
            location: sts.name,
            reportedKg: reportedAmount,
            verifiedKg: input.actualReceivedAmount,
            discrepancyKg,
            type: 'WEIGHT_MISMATCH',
            notes: input.note || `Discrepancy of ${discrepancyKg}kg observed at STS unloading`,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: managerId,
          action: 'VERIFY_VAN_WASTE',
          entity: 'STSWasteEntry',
          entityId: entry.id,
          details: { vanId: van.id, reportedKg: reportedAmount, verifiedKg: input.actualReceivedAmount },
        },
      });

      return {
        entry,
        van: updatedVan,
        sts: updatedSts,
        discrepancyKg,
      };
    });
  }

  public async createTruckRequest(
    managerId: string,
    stsId: string,
    input: { requestedAmount: number; requiredCapacity: number; priority?: string; notes?: string },
  ) {
    const sts = await prisma.sTS.findUnique({ where: { id: stsId } });
    if (!sts) {
      throw AppError.notFound('STS station not found');
    }

    const existingPending = await prisma.truckRequest.findFirst({
      where: { stsId, status: PickupStatus.PENDING },
    });

    if (existingPending) {
      throw AppError.conflict('An active truck request already exists for this STS');
    }

    return prisma.$transaction(async (tx) => {
      const request = await tx.truckRequest.create({
        data: {
          stsId,
          requestedKg: input.requestedAmount,
          urgency: input.priority || 'HIGH',
          status: PickupStatus.PENDING,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: managerId,
          action: 'CREATE_TRUCK_REQUEST',
          entity: 'TruckRequest',
          entityId: request.id,
          details: input,
        },
      });

      return request;
    });
  }
}

export const stsService = new STSService();
