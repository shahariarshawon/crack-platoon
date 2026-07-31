import { PickupStatus, VanStatus, VanTripStatus } from '@prisma/client';
import { ApiErrorCode, ServerEventNames } from '@smart-waste/shared';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { RealtimePublisher } from '../../realtime/realtime-publisher.js';
import { NotificationService } from '../../services/notification.service.js';

export class STSService {
  public async getOverview(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { sts: true },
    });

    const sts = user?.sts || (await prisma.sTS.findFirst());
    if (!sts) {
      throw AppError.notFound('No STS station found', ApiErrorCode.RESOURCE_NOT_FOUND);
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
      throw AppError.notFound('STS station not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    // Capacity overflow check
    if (sts.currentWaste + input.actualReceivedAmount > sts.capacityKg) {
      throw AppError.badRequest(
        `STS station overflow: Receiving ${input.actualReceivedAmount}kg exceeds maximum capacity (${sts.capacityKg}kg). Current waste: ${sts.currentWaste}kg.`,
        ApiErrorCode.VALIDATION_ERROR
      );
    }

    const van = await prisma.manualVan.findFirst({
      where: input.vanId ? { id: input.vanId } : { stsId: sts.id, currentLoad: { gt: 0 } },
      include: { driver: true },
    });

    if (!van) {
      throw AppError.notFound('Van not found or has zero current load', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    // Prevent duplicate verification for the same van trip if van current load is 0
    if (van.currentLoad <= 0) {
      throw AppError.conflict(
        'Duplicate verification prevented: Van current load is zero or already verified.',
        ApiErrorCode.DUPLICATE_RESOURCE
      );
    }

    const reportedAmount = van.currentLoad;
    const discrepancyKg = Math.abs(reportedAmount - input.actualReceivedAmount);

    const result = await prisma.$transaction(async (tx) => {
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

      // Update active van trips to COMPLETED
      await tx.vanTrip.updateMany({
        where: { vanId: van.id, status: { in: [VanTripStatus.COLLECTING, VanTripStatus.RETURNING_TO_STS, VanTripStatus.WAITING_STS_VERIFICATION] } },
        data: { status: VanTripStatus.COMPLETED, endTime: new Date(), collectedKg: input.actualReceivedAmount },
      });

      // 3. Update STS current waste
      const updatedSts = await tx.sTS.update({
        where: { id: sts.id },
        data: {
          currentWaste: { increment: input.actualReceivedAmount },
        },
      });

      // 4. Create WasteDiscrepancy record if discrepancy > 20kg
      let createdDiscrepancy = null;
      if (discrepancyKg > 20) {
        createdDiscrepancy = await tx.wasteDiscrepancy.create({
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
        createdDiscrepancy,
      };
    });

    // Compute Capacity details
    const fullness = Math.min(100, Math.round((result.sts.currentWaste / result.sts.capacityKg) * 100));
    let capacityStatus: 'NORMAL' | 'WARNING' | 'NEAR_FULL' | 'FULL' = 'NORMAL';
    if (fullness >= 100) capacityStatus = 'FULL';
    else if (fullness >= 85) capacityStatus = 'NEAR_FULL';
    else if (fullness >= 70) capacityStatus = 'WARNING';

    const capacityPayload = {
      stsId: sts.id,
      name: sts.name,
      code: sts.code,
      areaId: sts.areaId,
      currentWasteKg: result.sts.currentWaste,
      capacityKg: sts.capacityKg,
      availableCapacityKg: Math.max(0, sts.capacityKg - result.sts.currentWaste),
      fullnessPercentage: fullness,
      status: capacityStatus,
      updatedAt: result.sts.updatedAt.toISOString(),
    };

    // Emit real-time events AFTER DB transaction
    RealtimePublisher.publishToSTS(sts.id, ServerEventNames.STS_CAPACITY_UPDATED, 'STS', sts.id, capacityPayload, managerId);
    RealtimePublisher.publishToArea(sts.areaId, ServerEventNames.STS_CAPACITY_UPDATED, 'STS', sts.id, capacityPayload, managerId);
    RealtimePublisher.publishToRole('MAYOR', ServerEventNames.STS_CAPACITY_UPDATED, 'STS', sts.id, capacityPayload, managerId);
    RealtimePublisher.publishToRole('AREA_HEAD', ServerEventNames.STS_CAPACITY_UPDATED, 'STS', sts.id, capacityPayload, managerId);
    RealtimePublisher.publishToRole('LANDFILL_MANAGER', ServerEventNames.STS_CAPACITY_UPDATED, 'STS', sts.id, capacityPayload, managerId);

    if (capacityStatus === 'NEAR_FULL' || capacityStatus === 'FULL') {
      RealtimePublisher.publishToSTS(sts.id, ServerEventNames.STS_NEAR_FULL, 'STS', sts.id, capacityPayload, managerId);
      RealtimePublisher.publishToRole('MAYOR', ServerEventNames.STS_NEAR_FULL, 'STS', sts.id, capacityPayload, managerId);
      RealtimePublisher.publishToRole('AREA_HEAD', ServerEventNames.STS_NEAR_FULL, 'STS', sts.id, capacityPayload, managerId);
    }

    // Van load reset publication
    const vanPayload = {
      vanId: van.id,
      vanNo: van.vanNo,
      status: result.van.status,
      currentLoadKg: 0,
      maxLoadKg: van.maxLoadKg,
      areaId: van.areaId,
      stsId: van.stsId,
      tripCount: result.van.tripCount,
      updatedAt: result.van.updatedAt.toISOString(),
    };
    RealtimePublisher.publishToVan(van.id, ServerEventNames.VAN_LOAD_UPDATED, 'ManualVan', van.id, vanPayload, managerId);
    RealtimePublisher.publishToSTS(sts.id, ServerEventNames.VAN_LOAD_UPDATED, 'ManualVan', van.id, vanPayload, managerId);

    // Verification completed event
    RealtimePublisher.publishToSTS(sts.id, ServerEventNames.STS_VERIFICATION_COMPLETED, 'STSWasteEntry', result.entry.id, {
      entry: result.entry,
      vanId: van.id,
      verifiedKg: input.actualReceivedAmount,
      discrepancyKg: result.discrepancyKg,
      updatedAt: new Date().toISOString(),
    }, managerId);

    return result;
  }

  public async createTruckRequest(
    managerId: string,
    stsId: string,
    input: { requestedAmount: number; requiredCapacity: number; priority?: string; notes?: string },
  ) {
    const sts = await prisma.sTS.findUnique({ where: { id: stsId } });
    if (!sts) {
      throw AppError.notFound('STS station not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const existingPending = await prisma.truckRequest.findFirst({
      where: { stsId, status: PickupStatus.PENDING },
    });

    if (existingPending) {
      throw AppError.conflict('An active truck request already exists for this STS', ApiErrorCode.DUPLICATE_RESOURCE);
    }

    const request = await prisma.$transaction(async (tx) => {
      const created = await tx.truckRequest.create({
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
          entityId: created.id,
          details: input,
        },
      });

      return created;
    });

    const landfill = await prisma.landfill.findFirst();

    const requestPayload = {
      requestId: request.id,
      stsId: request.stsId,
      stsName: sts.name,
      requestedKg: request.requestedKg,
      urgency: request.urgency,
      status: request.status,
      createdAt: request.createdAt.toISOString(),
      updatedAt: request.createdAt.toISOString(),
    };

    RealtimePublisher.publishToSTS(stsId, ServerEventNames.TRUCK_REQUEST_CREATED, 'TruckRequest', request.id, requestPayload, managerId);
    if (landfill) {
      RealtimePublisher.publishToLandfill(landfill.id, ServerEventNames.TRUCK_REQUEST_CREATED, 'TruckRequest', request.id, requestPayload, managerId);
    }
    RealtimePublisher.publishToRole('LANDFILL_MANAGER', ServerEventNames.TRUCK_REQUEST_CREATED, 'TruckRequest', request.id, requestPayload, managerId);
    RealtimePublisher.publishToRole('MAYOR', ServerEventNames.TRUCK_REQUEST_CREATED, 'TruckRequest', request.id, requestPayload, managerId);

    // Notify Landfill Managers
    const managers = await prisma.user.findMany({ where: { role: 'LANDFILL_MANAGER' } });
    for (const mgr of managers) {
      await NotificationService.createNotification({
        userId: mgr.id,
        type: 'TRUCK_REQUESTED',
        title: 'New Motorized Truck Request',
        message: `${sts.name} requested a truck transfer for ${input.requestedAmount}kg of waste. Priority: ${input.priority || 'HIGH'}.`,
        data: { requestId: request.id, stsId, requestedKg: input.requestedAmount },
        relatedEntityType: 'TruckRequest',
        relatedEntityId: request.id,
      });
    }

    return request;
  }
}

export const stsService = new STSService();
