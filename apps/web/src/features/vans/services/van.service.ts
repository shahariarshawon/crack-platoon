import type { ManualVanDto, PickupDto } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const vanService = {
  getCurrentLoad: (): Promise<ManualVanDto> => {
    return api.get<ManualVanDto>(ENDPOINTS.vans.currentLoad);
  },

  getPendingRequests: (): Promise<PickupDto[]> => {
    return api.get<PickupDto[]>(ENDPOINTS.vans.pendingRequests);
  },

  getTrips: (): Promise<unknown[]> => {
    return api.get<unknown[]>(ENDPOINTS.vans.trips);
  },
};
