import { z } from 'zod';

export const createTruckRequestSchema = z.object({
  requestedAmount: z.number().positive('Requested amount must be positive'),
  requiredCapacity: z.number().positive('Required capacity must be positive'),
  priority: z.enum(['URGENT', 'HIGH', 'NORMAL']).default('HIGH'),
  notes: z.string().optional(),
});

export type CreateTruckRequestInput = z.infer<typeof createTruckRequestSchema>;
