import type { RewardAccountDto, RewardTransactionDto } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const rewardService = {
  getMyRewardAccount: (): Promise<RewardAccountDto> => {
    return api.get<RewardAccountDto>(ENDPOINTS.rewards.me);
  },

  getTransactions: (): Promise<RewardTransactionDto[]> => {
    return api.get<RewardTransactionDto[]>(ENDPOINTS.rewards.transactions);
  },
};
