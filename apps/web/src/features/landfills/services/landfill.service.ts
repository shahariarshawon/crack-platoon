import type { ReceiveTruckAtLandfillInput } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const landfillService = {
  receiveTruck: (landfillId: string, input: ReceiveTruckAtLandfillInput): Promise<unknown> => {
    return api.post<unknown>(ENDPOINTS.landfills.receiveTruck(landfillId), input);
  },

  getReceivingHistory: (): Promise<unknown[]> => {
    return api.get<unknown[]>(ENDPOINTS.landfills.receiving);
  },
};
