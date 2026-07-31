'use client';

import type { DispatchTruckInput } from '@smart-waste/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { queryKeys } from '@/lib/query/query-keys';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';
import { getFallbackRefetchInterval, pollingIntervals } from '@/lib/socket/polling-config';
import { truckService } from '../services/truck.service';

export function useTrucks() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.trucks.all,
    queryFn: truckService.getTrucks,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.truckOperation,
    }),
  });
}

export function useTruckRecommendations(requestId?: string) {
  return useQuery({
    queryKey: queryKeys.trucks.recommendations(requestId),
    queryFn: () => truckService.getRecommendations(requestId),
  });
}

export function useDispatchTruck() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ truckId, input }: { truckId: string; input: DispatchTruckInput }) =>
      truckService.dispatchTruck(truckId, input),
    onSuccess: () => {
      toast.success('Motorized truck dispatched to STS successfully!');
      queryClient.invalidateQueries({ queryKey: queryKeys.trucks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.landfillManager });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to dispatch truck');
    },
  });
}
