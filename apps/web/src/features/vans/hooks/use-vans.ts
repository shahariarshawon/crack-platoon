'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/query-keys';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';
import { getFallbackRefetchInterval, pollingIntervals } from '@/lib/socket/polling-config';
import { vanService } from '../services/van.service';

export function useVanCurrentLoad() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.vans.currentLoad,
    queryFn: vanService.getCurrentLoad,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.vanOperation,
    }),
  });
}

export function useVanPendingRequests() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.vans.pendingRequests,
    queryFn: vanService.getPendingRequests,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.activePickups,
    }),
  });
}
