import { PickupStatus, UserRole, WasteType } from '@prisma/client';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { QRService } from '../qr/qr.service.js';
import { calculateHaversineDistanceMeters } from '../../utils/geo.utils.js';
import { NotificationService } from '../../services/notification.service.js';
import { emitToUser, emitToRole } from '../../services/socket.service.js';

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
      throw AppError.conflict('An active pickup request already exists for your house.');
    }

    const pickup = await prisma.$transaction(async (tx: any) => {
      const created = await tx.pickupRequest.create({
        data: {
          houseId: house.id,
          requesterId: userId,
          wasteType: input.wasteType,
          estimatedKg: input.estimatedAmount,
          notes: input.note,
          status: PickupStatus.PENDING,
        },
        include: { house: true },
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

    // Notify Area / Driver
    emitToRole('VAN_DRIVER', 'pickup:updated', { pickupId: pickup.id, status: 'PENDING' });

    return pickup;
  }

  public async cancelPickup(userId: string, pickupId: string) {
    const pickup = await prisma.pickupRequest.findUnique({
      where: { id: pickupId },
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

    emitToUser(pickup.requesterId, 'pickup:updated', { pickupId, status: 'CANCELLED' });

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
    }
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
    return prisma.$transaction(async (tx: any) => {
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

      // Reward points only awarded if separation is PROPERLY_SEPARATED by driver verification
      let rewardPoints = 0;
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

        await tx.rewardAccount.update({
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

      // Save & Emit Notifications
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

      emitToUser(pickup.requesterId, 'pickup:updated', { pickupId, status: 'COMPLETED' });
      emitToUser(driverId, 'van:load-updated', { vanId: van.id, currentLoad: updatedVan.currentLoad });

      return {
        pickup: updatedPickup,
        van: updatedVan,
        rewardPoints,
        verificationMethod,
        distanceMeters,
      };
    });
  }
}

export const pickupsService = new PickupsService();
