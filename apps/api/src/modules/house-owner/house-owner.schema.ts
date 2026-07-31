import { WasteType } from '@prisma/client';
import { z } from 'zod';

export const createPickupRequestSchema = z.object({
  body: z.object({
    houseId: z.string().min(1, 'House ID is required'),
    wasteType: z.nativeEnum(WasteType).default(WasteType.MIXED),
    estimatedKg: z.number().min(0.5, 'Estimated weight must be at least 0.5 kg').max(100, 'Max weight limit exceeded'),
    notes: z.string().max(250, 'Notes cannot exceed 250 characters').optional(),
  }),
});

export const aiClassifyWasteSchema = z.object({
  body: z.object({
    description: z.string().min(2, 'Description or tags required for AI classification').optional(),
    photoUrl: z.string().url('Invalid photo URL').optional(),
  }),
});

export type CreatePickupRequestInput = z.infer<typeof createPickupRequestSchema>['body'];
export type AIClassifyWasteInput = z.infer<typeof aiClassifyWasteSchema>['body'];
