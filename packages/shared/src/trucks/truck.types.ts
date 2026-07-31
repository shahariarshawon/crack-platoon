export interface MotorizedTruckDto {
  id: string;
  truckNo: string;
  driverId?: string | null;
  driverName?: string | null;
  capacityTons: number;
  currentLoadTons: number;
  currentLocation: string;
  drivingHoursUsed: number;
  remainingDrivingHours: number;
  estimatedFuelLiters: number;
  status: 'IDLE' | 'LOADING' | 'TRANSITING' | 'UNLOADING' | 'MAINTENANCE';
}

export interface TruckRecommendationDto {
  truckId: string;
  recommendationScore: number;
  estimatedTripMinutes: number;
  reason: string;
  capacityScore: number;
  distanceScore: number;
  drivingHourScore: number;
  fuelEfficiencyScore: number;
}
