export interface ManualVanDto {
  id: string;
  vanNo: string;
  driverId?: string | null;
  driverName?: string | null;
  areaId: string;
  areaName: string;
  stsId: string;
  stsName: string;
  maxLoadKg: number;
  currentLoadKg: number;
  remainingCapacityKg: number;
  todayCompletedTrips: number;
  maxTripsPerDay: number;
  vanStatus: 'IDLE' | 'COLLECTING' | 'FULL' | 'TRANSITING' | 'UNLOADING' | 'MAINTENANCE';
}
