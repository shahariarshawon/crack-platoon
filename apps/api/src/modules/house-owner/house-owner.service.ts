import { PickupStatus, WasteType } from '@prisma/client';

import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import type { AIClassifyWasteInput, CreatePickupRequestInput } from './house-owner.schema.js';
import type { AIClassificationResult, HouseItemResponse } from './house-owner.types.js';

export class HouseOwnerService {
  /**
   * Get all houses owned by the logged-in House Owner
   */
  public async getMyHouses(userId: string): Promise<HouseItemResponse[]> {
    const houses = await prisma.house.findMany({
      where: { ownerId: userId },
      include: {
        area: { select: { id: true, name: true, code: true } },
        qrCode: { select: { id: true, code: true, qrImage: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return houses;
  }

  /**
   * Create a new pickup request (Ensures no duplicate active request for the same house)
   */
  public async createPickupRequest(userId: string, input: CreatePickupRequestInput) {
    const house = await prisma.house.findFirst({
      where: { id: input.houseId, ownerId: userId },
    });

    if (!house) {
      throw AppError.notFound('House not found or does not belong to user');
    }

    // Prevent duplicate active pickup request
    const existingActiveRequest = await prisma.pickupRequest.findFirst({
      where: {
        houseId: input.houseId,
        status: { in: [PickupStatus.PENDING, PickupStatus.IN_PROGRESS] },
      },
    });

    if (existingActiveRequest) {
      throw AppError.conflict(
        `There is already an active pickup request (Status: ${existingActiveRequest.status}) for this house. Please wait for completion.`,
      );
    }

    const pickup = await prisma.pickupRequest.create({
      data: {
        houseId: input.houseId,
        requesterId: userId,
        wasteType: input.wasteType,
        estimatedKg: input.estimatedKg,
        notes: input.notes,
        status: PickupStatus.PENDING,
      },
      include: {
        house: { select: { houseNo: true, address: true } },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId,
        title: 'Pickup Request Received',
        message: `Your ${input.wasteType.toLowerCase()} waste pickup request for ${house.houseNo} has been scheduled.`,
      },
    });

    return pickup;
  }

  /**
   * Get user's pickup requests history and active requests
   */
  public async getPickupRequests(userId: string) {
    return prisma.pickupRequest.findMany({
      where: { requesterId: userId },
      include: {
        house: { select: { id: true, houseNo: true, holdingNo: true, address: true } },
        vanPickup: { select: { id: true, weightKg: true, collectedAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get user notifications
   */
  public async getNotifications(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  /**
   * AI Waste Classifier Simulation
   */
  public async classifyWasteWithAI(input: AIClassifyWasteInput): Promise<AIClassificationResult> {
    const text = (input.description || '').toLowerCase();

    if (text.includes('bottle') || text.includes('plastic') || text.includes('can') || text.includes('paper') || text.includes('box')) {
      return {
        wasteType: WasteType.RECYCLABLE,
        confidence: 0.94,
        description: 'Recyclable materials detected (Plastics/Metals/Paper)',
        recommendations: [
          'Clean and dry plastic containers before pickup',
          'Separate paper boxes from liquids',
          'Earn bonus citizen reward points for segregated recyclable waste',
        ],
      };
    }

    if (text.includes('food') || text.includes('peel') || text.includes('fruit') || text.includes('vegetable') || text.includes('rice') || text.includes('organic')) {
      return {
        wasteType: WasteType.ORGANIC,
        confidence: 0.98,
        description: 'Organic / Biodegradable kitchen waste detected',
        recommendations: [
          'Keep organic waste in a sealed compostable bag',
          'Ensure dry separation from plastic or inorganic items',
        ],
      };
    }

    if (text.includes('battery') || text.includes('chemical') || text.includes('glass') || text.includes('e-waste') || text.includes('medical')) {
      return {
        wasteType: WasteType.HAZARDOUS,
        confidence: 0.91,
        description: 'Hazardous / E-Waste items detected',
        recommendations: [
          'Place hazardous items in a separate marked box',
          'Do not compress or mix with general household garbage',
        ],
      };
    }

    return {
      wasteType: WasteType.MIXED,
      confidence: 0.85,
      description: 'Mixed general household waste detected',
      recommendations: [
        'Separating organic and recyclable waste earns extra reward points!',
      ],
    };
  }
}

export const houseOwnerService = new HouseOwnerService();
