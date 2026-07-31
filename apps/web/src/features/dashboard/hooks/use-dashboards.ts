'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/query-keys';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';
import { getFallbackRefetchInterval, pollingIntervals } from '@/lib/socket/polling-config';
import { dashboardService } from '../services/dashboard.service';

export function useHouseOwnerDashboard() {
  const { connectionState } = useRealtimeStatus();
  return useQuery({
    queryKey: queryKeys.dashboard.houseOwner,
    queryFn: dashboardService.getHouseOwnerDashboard,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.aggregateDashboard,
    }),
  });
}

export function useVanDriverDashboard() {
  const { connectionState } = useRealtimeStatus();
  return useQuery({
    queryKey: queryKeys.dashboard.vanDriver,
    queryFn: dashboardService.getVanDriverDashboard,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.vanOperation,
    }),
  });
}

export function useSTSManagerDashboard() {
  const { connectionState } = useRealtimeStatus();
  return useQuery({
    queryKey: queryKeys.dashboard.stsManager,
    queryFn: dashboardService.getSTSManagerDashboard,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.stsCapacity,
    }),
  });
}

export function useLandfillManagerDashboard() {
  const { connectionState } = useRealtimeStatus();
  return useQuery({
    queryKey: queryKeys.dashboard.landfillManager,
    queryFn: dashboardService.getLandfillManagerDashboard,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.truckOperation,
    }),
  });
}

export function useAreaHeadDashboard() {
  const { connectionState } = useRealtimeStatus();
  return useQuery({
    queryKey: queryKeys.dashboard.areaHead,
    queryFn: dashboardService.getAreaHeadDashboard,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.aggregateDashboard,
    }),
  });
}

export function useMayorDashboard() {
  const { connectionState } = useRealtimeStatus();
  return useQuery({
    queryKey: queryKeys.dashboard.mayor,
    queryFn: dashboardService.getMayorDashboard,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.aggregateDashboard,
    }),
  });
}
