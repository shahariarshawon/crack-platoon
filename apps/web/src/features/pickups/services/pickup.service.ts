import type { CreatePickupInput, PickupDto, QrConfirmPickupInput } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const pickupService = {
  getPickups: (): Promise<PickupDto[]> => {
    return api.get<PickupDto[]>(ENDPOINTS.pickups.base);
  },

  createPickup: (input: CreatePickupInput): Promise<PickupDto> => {
    return api.post<PickupDto>(ENDPOINTS.pickups.base, input);
  },

  cancelPickup: (id: string): Promise<PickupDto> => {
    return api.patch<PickupDto>(ENDPOINTS.pickups.cancel(id));
  },

  confirmQrPickup: (pickupId: string, input: QrConfirmPickupInput): Promise<{ pickup: PickupDto; rewardPoints: number }> => {
    return api.patch<{ pickup: PickupDto; rewardPoints: number }>(ENDPOINTS.pickups.qrConfirm(pickupId), input);
  },
};
