import { WasteType } from '@prisma/client';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { GeminiService } from '../../integrations/gemini/gemini.service.js';

export class WasteScansService {
  public static async classifyAndSaveScan(
    userId: string,
    fileBuffer: Buffer,
    mimeType: string,
    photoUrl?: string
  ) {
    const house = await prisma.house.findFirst({
      where: { ownerId: userId },
    });

    if (!house) {
      throw AppError.badRequest('House not registered for current user.');
    }

    const aiResult = await GeminiService.classifyWasteImage(fileBuffer, mimeType);

    const wasteScan = await prisma.wasteScan.create({
      data: {
        houseId: house.id,
        scannedById: userId,
        provider: 'GEMINI',
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        detectedWasteType: aiResult.wasteType as WasteType,
        wasteType: aiResult.wasteType as WasteType,
        confidence: aiResult.confidence,
        aiConfidence: aiResult.confidence,
        detectedItems: JSON.stringify(aiResult.detectedItems),
        separationInstruction: aiResult.separationInstruction,
        photoUrl: photoUrl || null,
      },
    });

    return {
      scanId: wasteScan.id,
      aiResult,
      scanRecord: {
        id: wasteScan.id,
        houseId: wasteScan.houseId,
        detectedWasteType: wasteScan.detectedWasteType,
        confidence: wasteScan.confidence,
        photoUrl: wasteScan.photoUrl,
        createdAt: wasteScan.createdAt.toISOString(),
      },
    };
  }

  public static async getScanHistory(userId: string) {
    const scans = await prisma.wasteScan.findMany({
      where: { scannedById: userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return scans.map((s) => ({
      id: s.id,
      houseId: s.houseId,
      scannedById: s.scannedById,
      provider: s.provider,
      model: s.model,
      detectedWasteType: s.detectedWasteType,
      confidence: s.confidence,
      detectedItems: s.detectedItems ? (typeof s.detectedItems === 'string' ? JSON.parse(s.detectedItems) : s.detectedItems) : [],
      separationInstruction: s.separationInstruction,
      ownerCorrectedType: s.ownerCorrectedType,
      correctionReason: s.correctionReason,
      photoUrl: s.photoUrl,
      createdAt: s.createdAt.toISOString(),
    }));
  }

  public static async correctScanCategory(
    userId: string,
    scanId: string,
    ownerCorrectedType: WasteType,
    correctionReason?: string
  ) {
    const scan = await prisma.wasteScan.findUnique({
      where: { id: scanId },
    });

    if (!scan) {
      throw AppError.notFound('Waste scan record not found');
    }

    if (scan.scannedById !== userId) {
      throw AppError.forbidden('Unauthorized to update this scan');
    }

    const updated = await prisma.wasteScan.update({
      where: { id: scanId },
      data: {
        ownerCorrectedType,
        correctionReason,
        wasteType: ownerCorrectedType,
      },
    });

    return updated;
  }
}
