'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/query-keys';
import { rewardService } from '../services/reward.service';

export function useMyRewardAccount() {
  return useQuery({
    queryKey: queryKeys.rewards.me,
    queryFn: rewardService.getMyRewardAccount,
  });
}

export function useRewardTransactions() {
  return useQuery({
    queryKey: queryKeys.rewards.transactions,
    queryFn: rewardService.getTransactions,
  });
}
