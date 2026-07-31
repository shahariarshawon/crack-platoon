'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/query-keys';
import { vanService } from '../services/van.service';

export function useVanCurrentLoad() {
  return useQuery({
    queryKey: queryKeys.vans.currentLoad,
    queryFn: vanService.getCurrentLoad,
  });
}

export function useVanPendingRequests() {
  return useQuery({
    queryKey: queryKeys.vans.pendingRequests,
    queryFn: vanService.getPendingRequests,
  });
}
