'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/query-keys';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';
import { getFallbackRefetchInterval, pollingIntervals } from '@/lib/socket/polling-config';
import { notificationService } from '../services/notification.service';

export function useNotifications() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: notificationService.getNotifications,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.notifications,
    }),
  });
}

export function useUnreadNotificationCount() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: notificationService.getUnreadCount,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.notifications,
    }),
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount });
    },
  });
}
