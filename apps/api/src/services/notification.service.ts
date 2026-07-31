import prisma from '../db/prisma.js';
import { emitToUser } from './socket.service.js';
import { sendFCMPushNotification } from './firebase.service.js';

export interface CreateNotificationInput {
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, any>;
  relatedEntityType?: string;
  relatedEntityId?: string;
  idempotencyKey?: string;
}

export class NotificationService {
  public static async createNotification(input: CreateNotificationInput) {
    if (input.idempotencyKey) {
      const existing = await prisma.notification.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
      });
      if (existing) {
        return existing;
      }
    }

    const notification = await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        data: input.data ? JSON.stringify(input.data) : undefined,
        relatedEntityType: input.relatedEntityType,
        relatedEntityId: input.relatedEntityId,
        idempotencyKey: input.idempotencyKey,
      },
    });

    const dto = {
      id: notification.id,
      userId: notification.userId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: input.data,
      relatedEntityType: notification.relatedEntityType,
      relatedEntityId: notification.relatedEntityId,
      isRead: notification.isRead,
      createdAt: notification.createdAt.toISOString(),
    };

    // Emit Socket.IO
    emitToUser(input.userId, 'notification:new', dto);

    // Optional FCM push
    try {
      const pushDevice = await prisma.pushDevice.findFirst({
        where: { userId: input.userId, isActive: true },
        orderBy: { lastUsedAt: 'desc' },
      });
      if (pushDevice) {
        sendFCMPushNotification(pushDevice.token, input.title, input.message, {
          notificationId: notification.id,
          type: input.type,
        });
      }
    } catch {
      // Non-blocking FCM error
    }

    return dto;
  }
}
