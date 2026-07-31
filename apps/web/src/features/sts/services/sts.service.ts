import type { CreateTruckRequestInput, STSDto, VanWasteVerificationInput } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const stsService = {
  getOverview: (): Promise<STSDto> => {
    return api.get<STSDto>(ENDPOINTS.sts.overview);
  },

  getIncomingVans: (): Promise<unknown[]> => {
    return api.get<unknown[]>(ENDPOINTS.sts.incomingVans);
  },

  verifyVanWaste: (input: VanWasteVerificationInput): Promise<unknown> => {
    return api.post<unknown>(ENDPOINTS.sts.vanVerifications, input);
  },

  createTruckRequest: (stsId: string, input: CreateTruckRequestInput): Promise<unknown> => {
    return api.post<unknown>(ENDPOINTS.sts.truckRequests(stsId), input);
  },
};
