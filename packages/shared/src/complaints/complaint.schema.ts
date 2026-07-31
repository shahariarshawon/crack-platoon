import { z } from 'zod';

export const ComplaintCategoryEnum = z.enum([
  'VAN_DID_NOT_ARRIVE',
  'PICKUP_DELAYED',
  'PICKUP_MISSED',
  'WASTE_NOT_FULLY_COLLECTED',
  'QR_SCANNED_WITHOUT_COLLECTION',
  'WRONG_PICKUP_CONFIRMATION',
  'INCORRECT_WASTE_AMOUNT',
  'INCORRECT_SEPARATION_STATUS',
  'REWARD_NOT_RECEIVED',
  'DRIVER_RELATED_ISSUE',
  'OTHER',
]);

export type ComplaintCategory = z.infer<typeof ComplaintCategoryEnum>;

export const createComplaintSchema = z.object({
  category: ComplaintCategoryEnum,
  pickupId: z.string().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  imageUrl: z.string().url().optional(),
});

export type CreateComplaintInput = z.infer<typeof createComplaintSchema>;

export const updateComplaintStatusSchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']),
  comment: z.string().min(2, 'Comment is required'),
});

export type UpdateComplaintStatusInput = z.infer<typeof updateComplaintStatusSchema>;
