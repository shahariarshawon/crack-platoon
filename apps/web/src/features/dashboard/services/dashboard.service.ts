import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

const MOCK_HOUSE_OWNER = {
  currentPickupStatus: { id: 'REQ-101', status: 'IN_PROGRESS', wasteType: 'ORGANIC', driverName: 'Karim Mia', houseNo: 'H-12, Rd 5' },
  rewards: { totalPoints: 340, streakDays: 7, pointsRemaining: 160, nextTargetPoints: 500 },
  latestPickup: { date: '2026-07-30', wasteType: 'ORGANIC', status: 'COMPLETED' },
  complaintsSummary: { inProgress: 1, resolved: 3 },
  timeline: [
    { step: 'Pickup Requested', time: '08:30 AM', completed: true },
    { step: 'Van Assigned', time: '08:45 AM', completed: true },
    { step: 'Collection in Progress', time: '09:15 AM', completed: true },
    { step: 'STS Delivery Verified', time: 'Pending', completed: false },
  ],
  recentHistory: [
    { id: 'REC-1', date: '2026-07-29', wasteType: 'ORGANIC', kgCollected: 12, pointsEarned: 24, status: 'COMPLETED' },
    { id: 'REC-2', date: '2026-07-27', wasteType: 'RECYCLABLE', kgCollected: 8, pointsEarned: 16, status: 'COMPLETED' },
  ],
};

const MOCK_VAN_DRIVER = {
  currentLoadKg: 280,
  maxCapacityKg: 400,
  completedPickups: 14,
  pendingRequestsCount: 6,
  dailyTripsCount: 1,
  maxDailyTrips: 2,
  status: 'IN_PROGRESS',
  pendingRequests: [
    { id: 'REQ-201', houseId: 'H-14', address: 'Road 7, House 14', wasteType: 'ORGANIC', waitingMinutes: 25, distanceKm: 0.4, priority: 'HIGH' },
  ],
  currentRoute: [
    { stopOrder: 1, houseId: 'H-14', address: 'Road 7, House 14', kg: 15 },
    { stopOrder: 2, houseId: 'H-22', address: 'Road 9, House 22', kg: 20 },
  ],
};

const MOCK_STS_MANAGER = {
  stsName: 'Gulshan STS #01',
  currentWasteTons: 18.5,
  maxCapacityTons: 25.0,
  fullnessPercentage: 74,
  availableCapacityTons: 6.5,
  incomingVansCount: 4,
  pendingTruckRequestsCount: 2,
  incomingVans: [
    { vanId: 'VAN-GUL-01', driverName: 'Karim Mia', reportedLoadKg: 320, completedPickups: 18, status: 'EN_ROUTE', etaMinutes: 12 },
  ],
  recentWasteVerifications: [
    { id: 'VER-901', vanId: 'VAN-GUL-01', driverName: 'Karim Mia', reportedKg: 320, actualKg: 315, differenceKg: -5, verificationStatus: 'VERIFIED' },
  ],
};

const MOCK_LANDFILL_MANAGER = {
  landfillName: 'Aminbazar Central Landfill',
  totalWasteReceivedTodayTons: 142.5,
  availableCapacityTons: 12500,
  activeTruckDispatchesCount: 5,
  pendingSTSRequestsCount: 3,
  stsRequests: [
    { id: 'REQ-STS-01', stsName: 'Gulshan STS #01', fullnessPercentage: 88, requestedAmountTons: 15, waitingTimeHours: 1.5, priority: 'HIGH' },
  ],
  truckFleet: [
    { truckId: 'TRUCK-HD-101', capacityTons: 30, currentLoadTons: 25, currentLocation: 'En Route to Aminbazar', drivingHoursUsed: 4.5, estimatedFuelLiters: 45, status: 'DISPATCHED' },
  ],
  receivingHistory: [
    { id: 'REC-TR-501', truckId: 'TRUCK-HD-101', stsOrigin: 'Gulshan STS #01', grossWeightTons: 24.8, status: 'RECEIVED' },
  ],
};

const MOCK_AREA_HEAD = {
  wardName: 'Ward 01 - Gulshan',
  registeredHouses: 1240,
  pendingPickups: 18,
  activeManualVans: 8,
  delayedPickups: 2,
  stsFullnessPercentage: 74,
  openComplaints: 3,
  vanPerformance: [
    { vanId: 'VAN-GUL-01', driverName: 'Karim Mia', completedPickups: 18, dailyTrips: 1, currentLoadKg: 280, loadUtilizationPercent: 70, totalDistanceKm: 8.4, avgCollectionMinutes: 4.2, status: 'ACTIVE' },
  ],
};

const MOCK_MAYOR = {
  totalHouses: 14500,
  activePickupRequests: 142,
  totalManualVans: 85,
  nearFullSTSs: 2,
  activeTruckTrips: 12,
  wasteCollectedTodayTons: 184.2,
  landfillWasteReceivedTons: 142.5,
  pendingComplaints: 8,
  wasteDifferenceAlerts: 1,
  rewardParticipationRatePercent: 82,
  mapMarkers: [
    { id: 'STS-1', name: 'Gulshan STS #01', lat: 23.7925, lng: 90.4078, status: 'ACTIVE' },
  ],
  userAccountsSummary: [
    { role: 'HOUSE_OWNER', activeCount: 14500 },
    { role: 'VAN_DRIVER', activeCount: 85 },
    { role: 'STS_MANAGER', activeCount: 4 },
    { role: 'LANDFILL_MANAGER', activeCount: 1 },
    { role: 'AREA_HEAD', activeCount: 10 },
    { role: 'MAYOR', activeCount: 1 },
    { role: 'TRUCK_DRIVER', activeCount: 18 },
  ],
};

async function safeFetch<T>(endpoint: string, fallback: T): Promise<T> {
  try {
    return await api.get<T>(endpoint);
  } catch {
    return fallback;
  }
}

export const dashboardService = {
  getHouseOwnerDashboard: (): Promise<any> => safeFetch(ENDPOINTS.dashboard.houseOwner, MOCK_HOUSE_OWNER),
  getVanDriverDashboard: (): Promise<any> => safeFetch(ENDPOINTS.dashboard.vanDriver, MOCK_VAN_DRIVER),
  getSTSManagerDashboard: (): Promise<any> => safeFetch(ENDPOINTS.dashboard.stsManager, MOCK_STS_MANAGER),
  getLandfillManagerDashboard: (): Promise<any> => safeFetch(ENDPOINTS.dashboard.landfillManager, MOCK_LANDFILL_MANAGER),
  getAreaHeadDashboard: (): Promise<any> => safeFetch(ENDPOINTS.dashboard.areaHead, MOCK_AREA_HEAD),
  getMayorDashboard: (): Promise<any> => safeFetch(ENDPOINTS.dashboard.mayor, MOCK_MAYOR),
};
