import type { DispatchTruckInput, MotorizedTruckDto, TruckRecommendationDto } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const truckService = {
  getTrucks: (): Promise<MotorizedTruckDto[]> => {
    return api.get<MotorizedTruckDto[]>(ENDPOINTS.trucks.base);
  },

  getRecommendations: (requestId?: string): Promise<TruckRecommendationDto[]> => {
    return api.get<TruckRecommendationDto[]>(ENDPOINTS.trucks.recommendations, {
      params: requestId ? { truckRequestId: requestId } : undefined,
    });
  },

  dispatchTruck: (truckId: string, input: DispatchTruckInput): Promise<unknown> => {
    return api.post<unknown>(ENDPOINTS.trucks.dispatch(truckId), input);
  },
};
