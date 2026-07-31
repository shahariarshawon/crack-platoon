import { z } from 'zod';

export const vanWasteVerificationSchema = z.object({
  vanTripId: z.string().min(1, 'Van Trip ID is required'),
  actualReceivedAmount: z.number().positive('Actual received amount must be positive'),
  note: z.string().optional(),
});

export type VanWasteVerificationInput = z.infer<typeof vanWasteVerificationSchema>;
