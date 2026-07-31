import { z } from 'zod';

export const WasteTypeEnum = z.enum([
  'ORGANIC',
  'INORGANIC',
  'HAZARDOUS',
  'RECYCLABLE',
  'MIXED',
]);

export type WasteType = z.infer<typeof WasteTypeEnum>;

export const createPickupSchema = z.object({
  wasteType: WasteTypeEnum.default('ORGANIC'),
  estimatedAmount: z.number().positive('Amount must be greater than 0').default(5),
  note: z.string().max(500).optional(),
  wasteScanId: z.string().optional(),
});

export type CreatePickupInput = z.infer<typeof createPickupSchema>;

export const qrConfirmPickupSchema = z.object({
  houseQrCode: z.string().min(1, 'House QR Code is required'),
  collectedAmount: z.number().positive('Collected weight must be positive'),
  actualWasteType: WasteTypeEnum.default('ORGANIC'),
  separationStatus: z.enum(['PROPERLY_SEPARATED', 'PARTIALLY_SEPARATED', 'NOT_SEPARATED']).default('PROPERLY_SEPARATED'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export type QrConfirmPickupInput = z.infer<typeof qrConfirmPickupSchema>;
