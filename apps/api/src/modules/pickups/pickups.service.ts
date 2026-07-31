import { PickupStatus, UserRole, WasteType } from '@prisma/client';

import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';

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

    return prisma.$transaction(async (tx) => {
      const pickup = await tx.pickupRequest.create({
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
          entityId: pickup.id,
          details: { wasteType: input.wasteType, estimatedKg: input.estimatedAmount },
        },
      });

      return pickup;
    });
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

    return prisma.pickupRequest.update({
      where: { id: pickupId },
      data: { status: PickupStatus.CANCELLED },
    });
  }

  public async confirmQrPickup(
    driverId: string,
    pickupId: string,
    input: {
      houseQrCode: string;
      collectedAmount: number;
      actualWasteType: WasteType;
      separationStatus: string;
    },
  ) {
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { assignedVan: true },
    });

    if (!driver || !driver.assignedVan) {
      throw AppError.forbidden('Driver does not have an assigned manual van');
    }

    const van = driver.assignedVan;

    if (van.currentLoad + input.collectedAmount > van.maxLoadKg) {
      throw AppError.badRequest(`Van capacity exceeded! Current load: ${van.currentLoad}kg, Max: ${van.maxLoadKg}kg`);
    }

    const qrRecord = await prisma.houseQRCode.findUnique({
      where: { code: input.houseQrCode },
      include: { house: true },
    });

    if (!qrRecord) {
      throw AppError.badRequest('Invalid House QR Code');
    }

    const pickup = await prisma.pickupRequest.findUnique({
      where: { id: pickupId },
      include: { house: true, requester: true },
    });

    if (!pickup) {
      throw AppError.notFound('Pickup request not found');
    }

    if (pickup.houseId !== qrRecord.houseId) {
      throw AppError.badRequest('QR code does not match the house for this pickup request');
    }

    return prisma.$transaction(async (tx) => {
      // 1. Update pickup status
      const updatedPickup = await tx.pickupRequest.update({
        where: { id: pickupId },
        data: { status: PickupStatus.COMPLETED },
      });

      // 2. Create waste scan record
      const scan = await tx.wasteScan.create({
        data: {
          houseId: pickup.houseId,
          scannedById: driverId,
          qrCode: input.houseQrCode,
          wasteType: input.actualWasteType,
          weightKg: input.collectedAmount,
          isVerified: true,
        },
      });

      // 3. Create van pickup record
      await tx.vanPickup.create({
        data: {
          vanId: van.id,
          houseId: pickup.houseId,
          pickupRequestId: pickup.id,
          wasteScanId: scan.id,
          weightKg: input.collectedAmount,
        },
      });

      // 4. Update van current load
      const updatedVan = await tx.manualVan.update({
        where: { id: van.id },
        data: {
          currentLoad: van.currentLoad + input.collectedAmount,
        },
      });

      // 5. Award points to house owner reward account if properly separated
      const rewardPoints = input.separationStatus === 'PROPERLY_SEPARATED' ? 20 : 10;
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
          description: `Waste collected & verified (${input.separationStatus})`,
        },
      });

      // 6. Notify house owner
      await tx.notification.create({
        data: {
          userId: pickup.requesterId,
          title: 'Waste Picked Up Successfully',
          message: `Your ${input.collectedAmount}kg ${input.actualWasteType} waste was collected. Earned +${rewardPoints} points!`,
        },
      });

      return {
        pickup: updatedPickup,
        van: updatedVan,
        rewardPoints,
      };
    });
  }
}

export const pickupsService = new PickupsService();
