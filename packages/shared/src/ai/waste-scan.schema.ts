import { z } from 'zod';

export const AllowedWasteTypeEnum = z.enum([
  'ORGANIC',
  'RECYCLABLE',
  'NON_RECYCLABLE',
  'HAZARDOUS',
  'MIXED',
  'UNKNOWN',
]);

export const GeminiClassificationOutputSchema = z.object({
  wasteType: AllowedWasteTypeEnum,
  confidence: z.number().min(0).max(1),
  detectedItems: z.array(z.string().max(100)).max(20),
  isMixed: z.boolean(),
  needsManualReview: z.boolean(),
  separationInstruction: z.string().max(500),
  shortReason: z.string().max(300),
});

export const CorrectWasteScanSchema = z.object({
  ownerCorrectedType: AllowedWasteTypeEnum,
  correctionReason: z.string().max(300).optional(),
});
