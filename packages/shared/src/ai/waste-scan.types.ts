import { z } from 'zod';
import { AllowedWasteTypeEnum, GeminiClassificationOutputSchema, CorrectWasteScanSchema } from './waste-scan.schema.js';

export type AllowedWasteType = z.infer<typeof AllowedWasteTypeEnum>;
export type GeminiClassificationOutput = z.infer<typeof GeminiClassificationOutputSchema>;
export type CorrectWasteScanDto = z.infer<typeof CorrectWasteScanSchema>;

export type WasteScanDto = {
  id: string;
  houseId: string;
  scannedById: string;
  pickupId?: string;
  provider: string;
  model: string;
  detectedWasteType: AllowedWasteType;
  confidence: number;
  detectedItems: string[];
  separationInstruction?: string;
  ownerCorrectedType?: AllowedWasteType;
  correctionReason?: string;
  photoUrl?: string;
  createdAt: string;
};
