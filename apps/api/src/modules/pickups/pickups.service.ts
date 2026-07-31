import { PickupStatus, UserRole, WasteType } from '@prisma/client';
import { ApiErrorCode, ServerEventNames } from '@smart-waste/shared';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { QRService } from '../qr/qr.service.js';
import { calculateHaversineDistanceMeters } from '../../utils/geo.utils.js';
import { NotificationService } from '../../services/notification.service.js';
import { RealtimePublisher } from '../../realtime/realtime-publisher.js';

export class PickupsService {
  public async getPickups(userId: string, role: UserRole) {
    if (role === UserRole.HOUSE_OWNER) {
      return prisma.pickupRequest.findMany({
        where: { requesterId: userId },
        include: { house: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === UserRole.VAN_DRIVER) {
      const driver = await prisma.user.findUnique({
        where: { id: userId },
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
        include: { house: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    return prisma.pickupRequest.findMany({
      include: { house: true, requester: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  public async createPickup(userId: string, input: { wasteType: WasteType; estimatedAmount: number; note?: string }) {
    const house = await prisma.house.findFirst({
      where: { ownerId: userId },
    });

    if (!house) {
      throw AppError.badRequest('No house associated with your account. Please register a house first.');
    }

    const existingActive = await prisma.pickupRequest.findFirst({
      where: {
        houseId: house.id,
        status: { in: [PickupStatus.PENDING, PickupStatus.ACCEPTED, PickupStatus.IN_PROGRESS] },
      },
    });

    if (existingActive) {
      throw AppError.conflict('An active pickup request already exists for your house.', ApiErrorCode.ACTIVE_PICKUP_EXISTS);
    }

    const estimatedKg = (input as any).estimatedAmount ?? (input as any).estimatedKg ?? 5;

    const pickup = await prisma.$transaction(async (tx: any) => {
      const created = await tx.pickupRequest.create({
        data: {
          houseId: house.id,
          requesterId: userId,
          wasteType: input.wasteType,
          estimatedKg,
          notes: input.note,
          status: PickupStatus.PENDING,
        },
        include: { house: true, requester: true },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE_PICKUP_REQUEST',
          entity: 'PickupRequest',
          entityId: created.id,
          details: { wasteType: input.wasteType, estimatedKg: input.estimatedAmount },
        },
      });

      return created;
    });

    // Real-time Event Publication AFTER DB Transaction
    const payload = {
      pickupId: pickup.id,
      houseId: pickup.houseId,
      areaId: house.areaId,
      wasteType: pickup.wasteType,
      estimatedKg: pickup.estimatedKg,
      status: pickup.status,
      requesterId: pickup.requesterId,
      requesterName: pickup.requester?.name || 'Citizen',
      houseAddress: house.address,
      updatedAt: pickup.updatedAt ? pickup.updatedAt.toISOString() : new Date().toISOString(),
    };

    RealtimePublisher.publishToArea(house.areaId, ServerEventNames.PICKUP_CREATED, 'PickupRequest', pickup.id, payload, userId);
    RealtimePublisher.publishToHouse(house.id, ServerEventNames.PICKUP_CREATED, 'PickupRequest', pickup.id, payload, userId);
    RealtimePublisher.publishToUser(userId, ServerEventNames.PICKUP_CREATED, 'PickupRequest', pickup.id, payload, userId);
    RealtimePublisher.publishToRole('VAN_DRIVER', ServerEventNames.PICKUP_CREATED, 'PickupRequest', pickup.id, payload, userId);
    RealtimePublisher.publishToRole('MAYOR', ServerEventNames.PICKUP_CREATED, 'PickupRequest', pickup.id, payload, userId);
    RealtimePublisher.publishToRole('AREA_HEAD', ServerEventNames.PICKUP_CREATED, 'PickupRequest', pickup.id, payload, userId);

    return pickup;
  }

  public async cancelPickup(userId: string, pickupId: string) {
    const pickup = await prisma.pickupRequest.findUnique({
      where: { id: pickupId },
      include: { house: true },
    });

    if (!pickup) {
      throw AppError.notFound('Pickup request not found');
    }

    if (pickup.requesterId !== userId) {
      throw AppError.forbidden('You are not authorized to cancel this pickup request');
    }

    if (pickup.status === PickupStatus.COMPLETED || pickup.status === PickupStatus.CANCELLED) {
      throw AppError.badRequest(`Cannot cancel pickup with status: ${pickup.status}`);
    }

    const updated = await prisma.pickupRequest.update({
      where: { id: pickupId },
      data: { status: PickupStatus.CANCELLED },
    });

    const payload = {
      pickupId: updated.id,
      houseId: updated.houseId,
      areaId: pickup.house.areaId,
      wasteType: updated.wasteType,
      status: updated.status,
      requesterId: updated.requesterId,
      updatedAt: updated.updatedAt.toISOString(),
    };

    RealtimePublisher.publishToUser(updated.requesterId, ServerEventNames.PICKUP_CANCELLED, 'PickupRequest', updated.id, payload, userId);
    RealtimePublisher.publishToHouse(updated.houseId, ServerEventNames.PICKUP_CANCELLED, 'PickupRequest', updated.id, payload, userId);
    RealtimePublisher.publishToArea(pickup.house.areaId, ServerEventNames.PICKUP_CANCELLED, 'PickupRequest', updated.id, payload, userId);
    RealtimePublisher.publishToRole('VAN_DRIVER', ServerEventNames.PICKUP_CANCELLED, 'PickupRequest', updated.id, payload, userId);

    return updated;
  }

  public async confirmQrPickup(
    driverId: string,
    pickupId: string,
    input: {
      qrPayload?: any;
      houseQrCode?: string;
      latitude: number;
      longitude: number;
      gpsAccuracy?: number;
      collectedAmount: number;
      actualWasteType: WasteType;
      separationStatus: string;
      idempotencyKey?: string;
    },
  ) {
    // 1. Idempotency Check
    if (input.idempotencyKey) {
      const existingScan = await prisma.qRScanEvent.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
      });
      if (existingScan) {
        throw AppError.conflict('Duplicate request detected: This pickup has already been processed with this idempotency key.');
      }
    }

    // 2. Validate Driver & Manual Van
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver || !driver.assignedVan) {
      throw AppError.forbidden('Authenticated user is not assigned to an active manual collection van.');
    }

    const van = driver.assignedVan;

    if (van.currentLoad + input.collectedAmount > van.maxLoadKg) {
      throw AppError.badRequest(`Van capacity exceeded! Current load: ${van.currentLoad}kg, New total: ${van.currentLoad + input.collectedAmount}kg, Max allowed: ${van.maxLoadKg}kg`);
    }

    // 3. Find Pickup Request
    const pickup = await prisma.pickupRequest.findUnique({
      where: { id: pickupId },
      include: { house: { include: { qrCode: true } }, requester: true },
    });

    if (!pickup) {
      throw AppError.notFound('Pickup request not found');
    }

    if (pickup.status === PickupStatus.COMPLETED) {
      throw AppError.badRequest('This pickup request has already been completed.');
    }

    // 4. Verify House QR Payload Signature & House Match
    let publicCode = input.houseQrCode;
    if (input.qrPayload) {
      const isValidSig = QRService.verifyQRPayload(input.qrPayload);
      if (!isValidSig) {
        throw AppError.badRequest('INVALID_HOUSE_QR_SIGNATURE: QR payload HMAC signature verification failed.');
      }
      publicCode = input.qrPayload.house;
    }

    const qrRecord = await prisma.houseQRCode.findFirst({
      where: {
        OR: [{ code: publicCode }, { houseId: pickup.houseId }],
      },
    });

    if (!qrRecord || !qrRecord.isActive) {
      throw AppError.badRequest('House QR Code is inactive or invalid.');
    }

    if (qrRecord.houseId !== pickup.houseId) {
      throw AppError.badRequest('HOUSE_PICKUP_MISMATCH: The scanned QR code does not belong to the house for this pickup request.');
    }

    // 5. GPS Validation
    const houseLat = pickup.house.latitude;
    const houseLng = pickup.house.longitude;
    let distanceMeters = 0;
    let verificationMethod: 'PHONE_GPS' | 'MANUAL_VERIFICATION' = 'PHONE_GPS';

    const maxGeofenceMeters = Number(process.env.HOUSE_QR_GEOFENCE_METERS || 80);

    if (houseLat != null && houseLng != null) {
      distanceMeters = calculateHaversineDistanceMeters(input.latitude, input.longitude, houseLat, houseLng);
      if (distanceMeters > maxGeofenceMeters) {
        verificationMethod = 'MANUAL_VERIFICATION';
      }
    } else {
      verificationMethod = 'MANUAL_VERIFICATION';
    }

    // 6. Execute Single Prisma Transaction
    const result = await prisma.$transaction(async (tx: any) => {
      // Update Pickup Status
      const updatedPickup = await tx.pickupRequest.update({
        where: { id: pickupId },
        data: { status: PickupStatus.COMPLETED },
      });

      // Save QR Scan Event
      await tx.qRScanEvent.create({
        data: {
          pickupId,
          houseQRCodeId: qrRecord.id,
          driverId,
          vanId: van.id,
          latitude: input.latitude,
          longitude: input.longitude,
          gpsAccuracy: input.gpsAccuracy || 10,
          distanceMeters,
          result: 'SUCCESS',
          verificationMethod,
          idempotencyKey: input.idempotencyKey,
        },
      });

      // Create Waste Scan Record
      const scan = await tx.wasteScan.create({
        data: {
          houseId: pickup.houseId,
          scannedById: driverId,
          pickupId: pickup.id,
          qrCode: qrRecord.code,
          detectedWasteType: input.actualWasteType,
          wasteType: input.actualWasteType,
          weightKg: input.collectedAmount,
          confidence: 1.0,
          isVerified: true,
        },
      });

      // Create Van Pickup Record
      await tx.vanPickup.create({
        data: {
          vanId: van.id,
          houseId: pickup.houseId,
          pickupRequestId: pickup.id,
          wasteScanId: scan.id,
          weightKg: input.collectedAmount,
        },
      });

      // Update Van Load
      const updatedVan = await tx.manualVan.update({
        where: { id: van.id },
        data: {
          currentLoad: van.currentLoad + input.collectedAmount,
          status: van.currentLoad + input.collectedAmount >= van.maxLoadKg ? 'FULL' : 'COLLECTING',
        },
      });

      // Reward points only awarded if separation is PROPERLY_SEPARATED
      let rewardPoints = 0;
      let updatedRewardAccount = null;
      if (input.separationStatus === 'PROPERLY_SEPARATED') {
        rewardPoints = 20;
        let rewardAccount = await tx.rewardAccount.findUnique({
          where: { userId: pickup.requesterId },
        });

        if (!rewardAccount) {
          rewardAccount = await tx.rewardAccount.create({
            data: { userId: pickup.requesterId, balancePoints: 0, totalEarned: 0 },
          });
        }

        updatedRewardAccount = await tx.rewardAccount.update({
          where: { id: rewardAccount.id },
          data: {
            balancePoints: { increment: rewardPoints },
            totalEarned: { increment: rewardPoints },
          },
        });

        await tx.rewardTransaction.create({
          data: {
            rewardAccountId: rewardAccount.id,
            points: rewardPoints,
            type: 'PICKUP_REWARD',
            description: 'Earned for proper waste separation during pedal van collection',
          },
        });
      }

      // Log Audit
      await tx.auditLog.create({
        data: {
          userId: driverId,
          action: 'CONFIRM_QR_PICKUP',
          entity: 'PickupRequest',
          entityId: pickupId,
          details: {
            collectedKg: input.collectedAmount,
            separationStatus: input.separationStatus,
            distanceMeters,
            verificationMethod,
            rewardPoints,
          },
        },
      });

      // Save Notifications
      await NotificationService.createNotification({
        userId: pickup.requesterId,
        type: 'PICKUP_COMPLETED',
        title: 'Waste Collected Successfully',
        message: `Your pedal van driver collected ${input.collectedAmount}kg of waste. ${rewardPoints > 0 ? `Earned +${rewardPoints} points for proper separation!` : ''}`,
        data: { pickupId, weightKg: input.collectedAmount, rewardPoints },
        relatedEntityType: 'PickupRequest',
        relatedEntityId: pickupId,
      });

      if (rewardPoints > 0) {
        await NotificationService.createNotification({
          userId: pickup.requesterId,
          type: 'REWARD_ADDED',
          title: 'Reward Points Added',
          message: `+${rewardPoints} points credited to your account for proper waste separation!`,
          data: { points: rewardPoints },
          relatedEntityType: 'RewardAccount',
          relatedEntityId: pickup.requesterId,
        });
      }

      return {
        pickup: updatedPickup,
        van: updatedVan,
        rewardPoints,
        rewardAccount: updatedRewardAccount,
        verificationMethod,
        distanceMeters,
      };
    });

    // Real-time Event Publication AFTER DB Transaction succeeds
    const pickupPayload = {
      pickupId: result.pickup.id,
      houseId: result.pickup.houseId,
      areaId: pickup.house.areaId,
      wasteType: result.pickup.wasteType,
      status: result.pickup.status,
      requesterId: pickup.requesterId,
      updatedAt: result.pickup.updatedAt.toISOString(),
    };

    const vanPayload = {
      vanId: van.id,
      vanNo: van.vanNo,
      status: result.van.status,
      currentLoadKg: result.van.currentLoad,
      maxLoadKg: van.maxLoadKg,
      areaId: van.areaId,
      stsId: van.stsId,
      updatedAt: result.van.updatedAt.toISOString(),
    };

    RealtimePublisher.publishToHouse(result.pickup.houseId, ServerEventNames.PICKUP_COMPLETED, 'PickupRequest', result.pickup.id, pickupPayload, driverId);
    RealtimePublisher.publishToUser(pickup.requesterId, ServerEventNames.PICKUP_COMPLETED, 'PickupRequest', result.pickup.id, pickupPayload, driverId);
    RealtimePublisher.publishToVan(van.id, ServerEventNames.PICKUP_COMPLETED, 'PickupRequest', result.pickup.id, pickupPayload, driverId);
    RealtimePublisher.publishToArea(van.areaId, ServerEventNames.PICKUP_COMPLETED, 'PickupRequest', result.pickup.id, pickupPayload, driverId);
    RealtimePublisher.publishToSTS(van.stsId, ServerEventNames.PICKUP_COMPLETED, 'PickupRequest', result.pickup.id, pickupPayload, driverId);

    // Emit Van Load update
    RealtimePublisher.publishToVan(van.id, ServerEventNames.VAN_LOAD_UPDATED, 'ManualVan', van.id, vanPayload, driverId);
    RealtimePublisher.publishToSTS(van.stsId, ServerEventNames.VAN_LOAD_UPDATED, 'ManualVan', van.id, vanPayload, driverId);
    RealtimePublisher.publishToArea(van.areaId, ServerEventNames.VAN_LOAD_UPDATED, 'ManualVan', van.id, vanPayload, driverId);

    // Emit Reward update if points earned
    if (result.rewardAccount) {
      const rewardPayload = {
        userId: pickup.requesterId,
        balancePoints: result.rewardAccount.balancePoints,
        totalEarned: result.rewardAccount.totalEarned,
        pointsAdded: result.rewardPoints,
        updatedAt: result.rewardAccount.updatedAt.toISOString(),
      };
      RealtimePublisher.publishToUser(pickup.requesterId, ServerEventNames.REWARD_UPDATED, 'RewardAccount', result.rewardAccount.id, rewardPayload, driverId);
      RealtimePublisher.publishToHouse(pickup.houseId, ServerEventNames.REWARD_UPDATED, 'RewardAccount', result.rewardAccount.id, rewardPayload, driverId);
    }

    return result;
  }
}

export const pickupsService = new PickupsService();
