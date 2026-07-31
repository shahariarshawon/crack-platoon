import prisma from '../../db/prisma.js';

export class NotificationsService {
  public async getNotifications(userId: string) {
    const list = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return list.map((n: any) => ({
      id: n.id,
      userId: n.userId,
      type: n.type as any,
      title: n.title,
      message: n.message,
      data: n.data ? (typeof n.data === 'string' ? JSON.parse(n.data) : n.data) : undefined,
      relatedEntityType: n.relatedEntityType || undefined,
      relatedEntityId: n.relatedEntityId || undefined,
      isRead: n.isRead,
      readAt: n.readAt ? n.readAt.toISOString() : undefined,
      createdAt: n.createdAt.toISOString(),
    }));
  }

  public async getUnreadCount(userId: string) {
    const count = await prisma.notification.count({
      where: { userId, isRead: false },
    });
    return { count };
  }

  public async markAsRead(userId: string, notificationId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  public async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  public async registerPushDevice(userId: string, token: string, platform = 'web', userAgent?: string) {
    return prisma.pushDevice.upsert({
      where: { token },
      update: {
        userId,
        platform,
        userAgent,
        isActive: true,
        lastUsedAt: new Date(),
      },
      create: {
        userId,
        token,
        platform,
        userAgent,
        isActive: true,
      },
    });
  }

  public async unregisterPushDevice(userId: string, token: string) {
    return prisma.pushDevice.updateMany({
      where: { userId, token },
      data: { isActive: false },
    });
  }
}

export const notificationsService = new NotificationsService();
