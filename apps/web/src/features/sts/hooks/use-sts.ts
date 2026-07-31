'use client';

import type { CreateTruckRequestInput, VanWasteVerificationInput } from '@smart-waste/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { queryKeys } from '@/lib/query/query-keys';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';
import { getFallbackRefetchInterval, pollingIntervals } from '@/lib/socket/polling-config';
import { stsService } from '../services/sts.service';

export function useSTSOverview() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.sts.overview,
    queryFn: stsService.getOverview,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.stsCapacity,
    }),
  });
}

export function useSTSIncomingVans() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.sts.incomingVans,
    queryFn: stsService.getIncomingVans,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.vanOperation,
    }),
  });
}

export function useVerifyVanWaste() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: VanWasteVerificationInput) => stsService.verifyVanWaste(input),
    onSuccess: () => {
      toast.success('Van waste verified and added to STS capacity!');
      queryClient.invalidateQueries({ queryKey: queryKeys.sts.overview });
      queryClient.invalidateQueries({ queryKey: queryKeys.sts.incomingVans });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to verify van waste');
    },
  });
}

export function useCreateTruckRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ stsId, input }: { stsId: string; input: CreateTruckRequestInput }) =>
      stsService.createTruckRequest(stsId, input),
    onSuccess: () => {
      toast.success('Motorized truck requested successfully!');
      queryClient.invalidateQueries({ queryKey: queryKeys.sts.overview });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stsManager });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.landfillManager });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to request truck');
    },
  });
}
