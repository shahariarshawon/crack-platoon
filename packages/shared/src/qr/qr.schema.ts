import { z } from 'zod';

export const HouseQRPayloadSchema = z.object({
  v: z.number().int().default(1),
  house: z.string().min(1),
  sig: z.string().min(1),
});

export const QRConfirmSchema = z.object({
  pickupId: z.string().min(1),
  qrPayload: HouseQRPayloadSchema,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  gpsAccuracy: z.number().min(0),
  collectedAmountKg: z.number().positive(),
  actualWasteType: z.enum(['ORGANIC', 'RECYCLABLE', 'NON_RECYCLABLE', 'INORGANIC', 'HAZARDOUS', 'MIXED', 'UNKNOWN']),
  separationStatus: z.enum(['PROPERLY_SEPARATED', 'IMPROPERLY_SEPARATED', 'UNABLE_TO_VERIFY']),
  idempotencyKey: z.string().optional(),
});

export const RotateQRSchema = z.object({
  reason: z.string().optional(),
});
