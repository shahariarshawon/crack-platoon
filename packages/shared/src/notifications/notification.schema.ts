import { z } from 'zod';

export const NotificationTypeEnum = z.enum([
  'PICKUP_REQUESTED',
  'VAN_ASSIGNED',
  'VAN_APPROACHING',
  'PICKUP_COMPLETED',
  'REWARD_ADDED',
  'COMPLAINT_UPDATED',
  'STS_NEAR_FULL',
  'TRUCK_REQUESTED',
  'TRUCK_ASSIGNED',
  'WASTE_DISCREPANCY',
  'SYSTEM',
]);

export const RegisterPushDeviceSchema = z.object({
  token: z.string().min(10),
  platform: z.string().default('web'),
  userAgent: z.string().optional(),
});
