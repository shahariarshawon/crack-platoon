import { z } from 'zod';
import { NotificationTypeEnum, RegisterPushDeviceSchema } from './notification.schema.js';

export type NotificationType = z.infer<typeof NotificationTypeEnum>;
export type RegisterPushDeviceDto = z.infer<typeof RegisterPushDeviceSchema>;

export type NotificationDto = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  relatedEntityType?: string;
  relatedEntityId?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
};
