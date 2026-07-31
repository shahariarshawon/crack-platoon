import type { NotificationDto } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const notificationService = {
  getNotifications: (): Promise<NotificationDto[]> => {
    return api.get<NotificationDto[]>(ENDPOINTS.notifications.base);
  },

  getUnreadCount: (): Promise<{ count: number }> => {
    return api.get<{ count: number }>(ENDPOINTS.notifications.unreadCount);
  },

  markAsRead: (id: string): Promise<void> => {
    return api.patch<void>(ENDPOINTS.notifications.read(id));
  },

  markAllAsRead: (): Promise<void> => {
    return api.patch<void>(ENDPOINTS.notifications.readAll);
  },
};
