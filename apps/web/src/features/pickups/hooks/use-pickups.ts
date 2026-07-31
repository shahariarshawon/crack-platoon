'use client';

import type { CreatePickupInput, QrConfirmPickupInput } from '@smart-waste/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { queryKeys } from '@/lib/query/query-keys';
import { useRealtimeStatus } from '@/hooks/use-realtime-status';
import { getFallbackRefetchInterval, pollingIntervals } from '@/lib/socket/polling-config';
import { pickupService } from '../services/pickup.service';

export function usePickups() {
  const { connectionState } = useRealtimeStatus();

  return useQuery({
    queryKey: queryKeys.pickups.all,
    queryFn: pickupService.getPickups,
    refetchInterval: getFallbackRefetchInterval({
      socketStatus: connectionState,
      interval: pollingIntervals.activePickups,
    }),
  });
}

export function useCreatePickup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePickupInput) => pickupService.createPickup(input),
    onSuccess: () => {
      toast.success('Waste pickup request submitted successfully!');
      queryClient.invalidateQueries({ queryKey: queryKeys.pickups.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit pickup request');
    },
  });
}

export function useCancelPickup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pickupService.cancelPickup(id),
    onSuccess: () => {
      toast.success('Pickup request cancelled');
      queryClient.invalidateQueries({ queryKey: queryKeys.pickups.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to cancel pickup request');
    },
  });
}

export function useConfirmQrPickup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pickupId, input }: { pickupId: string; input: QrConfirmPickupInput }) =>
      pickupService.confirmQrPickup(pickupId, input),
    onSuccess: (data) => {
      toast.success(`Door QR verified! Earned +${data.rewardPoints} points for house owner.`);
      queryClient.invalidateQueries({ queryKey: queryKeys.pickups.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.vans.currentLoad });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.vanDriver });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to confirm QR pickup');
    },
  });
}
