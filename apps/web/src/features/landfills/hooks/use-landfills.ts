'use client';

import type { ReceiveTruckAtLandfillInput } from '@smart-waste/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { queryKeys } from '@/lib/query/query-keys';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';
import { getFallbackRefetchInterval, pollingIntervals } from '@/lib/socket/polling-config';
import { landfillService } from '../services/landfill.service';

export function useLandfillReceivingHistory() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.landfills.receiving,
    queryFn: landfillService.getReceivingHistory,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.truckOperation,
    }),
  });
}

export function useReceiveTruckAtLandfill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ landfillId, input }: { landfillId: string; input: ReceiveTruckAtLandfillInput }) =>
      landfillService.receiveTruck(landfillId, input),
    onSuccess: () => {
      toast.success('Truck waste received & verified at landfill!');
      queryClient.invalidateQueries({ queryKey: queryKeys.landfills.receiving });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.landfillManager });
      queryClient.invalidateQueries({ queryKey: queryKeys.trucks.all });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to receive truck at landfill');
    },
  });
}
