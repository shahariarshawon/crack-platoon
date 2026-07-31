import type {
  AreaHeadDashboardData,
  HouseOwnerDashboardData,
  LandfillManagerDashboardData,
  MayorDashboardData,
  NotificationItem,
  STSManagerDashboardData,
  VanDriverDashboardData,
} from '../types/dashboard.types';

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Pickup Completed',
    message: 'Van Driver Karim Mia completed waste collection from House #12/A.',
    type: 'pickup',
    isRead: false,
    createdAt: '10 mins ago',
  },
  {
    id: 'notif-2',
    title: 'Reward Points Added',
    message: 'You earned 25 bonus points for perfect waste separation!',
    type: 'reward',
    isRead: false,
    createdAt: '1 hour ago',
  },
  {
    id: 'notif-3',
    title: 'STS Capacity Alert',
    message: 'Gulshan STS #01 has reached 88% capacity. Truck dispatch requested.',
    type: 'capacity',
    isRead: true,
    createdAt: '2 hours ago',
  },
  {
    id: 'notif-4',
    title: 'Truck Dispatched',
    message: 'Heavy Motorized Truck TRUCK-102 dispatched to Gulshan STS #01.',
    type: 'truck',
    isRead: true,
    createdAt: '3 hours ago',
  },
  {
    id: 'notif-5',
    title: 'Waste Difference Flagged',
    message: 'Discrepancy of 15 kg detected on Van VAN-GUL-03 verification.',
    type: 'discrepancy',
    isRead: false,
    createdAt: '4 hours ago',
  },
];

export const MOCK_HOUSE_OWNER_DATA: HouseOwnerDashboardData = {
  currentPickupStatus: {
    id: 'PICKUP-8821',
    houseNo: 'House #12/A',
    wasteType: 'ORGANIC',
    estimatedKg: 6.5,
    status: 'IN_PROGRESS',
    vanId: 'VAN-GUL-01',
    driverName: 'Karim Mia (Pedal Van)',
    updatedAt: '12 mins ago',
  },
  rewards: {
    totalPoints: 340,
    streakDays: 7,
    nextTargetPoints: 500,
    pointsRemaining: 160,
  },
  latestPickup: {
    id: 'PICKUP-8819',
    wasteType: 'RECYCLABLE',
    date: '2026-07-30',
    qrVerified: true,
    separationVerified: true,
  },
  complaintsSummary: {
    open: 0,
    inProgress: 1,
    resolved: 3,
  },
  timeline: [
    { step: 'Request Submitted', time: '08:30 AM', completed: true },
    { step: 'Van Driver Assigned', time: '08:45 AM', completed: true },
    { step: 'Van Approaching House', time: '09:10 AM', completed: true },
    { step: 'Door QR Scanned', time: 'Pending', completed: false },
    { step: 'Collection Completed', time: 'Pending', completed: false },
  ],
  recentHistory: [
    { id: 'PK-991', date: '2026-07-30', wasteType: 'RECYCLABLE', kgCollected: 4.2, pointsEarned: 25, status: 'COMPLETED' },
    { id: 'PK-987', date: '2026-07-28', wasteType: 'ORGANIC', kgCollected: 8.0, pointsEarned: 20, status: 'COMPLETED' },
    { id: 'PK-981', date: '2026-07-26', wasteType: 'MIXED', kgCollected: 6.1, pointsEarned: 10, status: 'COMPLETED' },
  ],
};

/**
 * Note: Manual Pedal-Powered Bangladeshi Van has NO fuel information!
 */
export const MOCK_VAN_DRIVER_DATA: VanDriverDashboardData = {
  pendingRequestsCount: 8,
  currentLoadKg: 280,
  maxCapacityKg: 400,
  remainingCapacityKg: 120,
  todayCompletedTrips: 1,
  maxTripsPerDay: 2,
  vanStatus: 'COLLECTING',
  assignedSTS: {
    id: 'sts-1',
    name: 'Gulshan STS #01',
    distanceKm: 0.8,
  },
  pendingRequests: [
    { id: 'REQ-101', houseId: 'House #12/A', address: 'Road #4, Block B', area: 'Ward 01', requestTime: '08:30 AM', waitingMinutes: 45, wasteType: 'ORGANIC', distanceKm: 0.2, priority: 'HIGH', status: 'PENDING' },
    { id: 'REQ-102', houseId: 'House #14/B', address: 'Road #4, Block B', area: 'Ward 01', requestTime: '08:42 AM', waitingMinutes: 33, wasteType: 'RECYCLABLE', distanceKm: 0.4, priority: 'MEDIUM', status: 'PENDING' },
    { id: 'REQ-103', houseId: 'House #08/C', address: 'Road #6, Block C', area: 'Ward 01', requestTime: '09:00 AM', waitingMinutes: 15, wasteType: 'ORGANIC', distanceKm: 0.7, priority: 'NORMAL', status: 'PENDING' },
  ],
  currentRoute: [
    { stopOrder: 1, houseId: 'House #12/A', address: 'Road #4, Block B', kg: 6.5 },
    { stopOrder: 2, houseId: 'House #14/B', address: 'Road #4, Block B', kg: 4.2 },
    { stopOrder: 3, houseId: 'House #08/C', address: 'Road #6, Block C', kg: 8.0 },
  ],
};

export const MOCK_STS_MANAGER_DATA: STSManagerDashboardData = {
  currentWasteTons: 17.6,
  maxCapacityTons: 20.0,
  fullnessPercentage: 88,
  availableCapacityTons: 2.4,
  incomingVansCount: 4,
  pendingTruckRequestsCount: 1,
  discrepancyAlerts: 2,
  incomingVans: [
    { vanId: 'VAN-GUL-01', driverName: 'Karim Mia', reportedLoadKg: 380, etaMinutes: 5, completedPickups: 14, status: 'RETURNING' },
    { vanId: 'VAN-GUL-03', driverName: 'Abul Kalam', reportedLoadKg: 350, etaMinutes: 12, completedPickups: 12, status: 'EN_ROUTE' },
    { vanId: 'VAN-GUL-04', driverName: 'Jamal Uddin', reportedLoadKg: 310, etaMinutes: 20, completedPickups: 10, status: 'COLLECTING' },
  ],
  recentWasteVerifications: [
    { id: 'VER-501', vanId: 'VAN-GUL-02', driverName: 'Sujon Ahmed', reportedKg: 360, actualKg: 345, differenceKg: -15, verificationStatus: 'DISCREPANCY', arrivalTime: '09:15 AM' },
    { id: 'VER-500', vanId: 'VAN-GUL-05', driverName: 'Billal Hossain', reportedKg: 380, actualKg: 380, differenceKg: 0, verificationStatus: 'MATCHED', arrivalTime: '08:50 AM' },
  ],
};

/**
 * Motorized Trucks HAVE fuel information (Truck fuel monitoring is enabled)
 */
export const MOCK_LANDFILL_MANAGER_DATA: LandfillManagerDashboardData = {
  pendingSTSRequestsCount: 3,
  availableTrucksCount: 6,
  activeTruckTripsCount: 4,
  todayReceivedTons: 142.5,
  trucksNearDrivingLimitCount: 1,
  discrepancyAlertsCount: 1,
  stsRequests: [
    { id: 'TREQ-701', stsId: 'sts-1', stsName: 'Gulshan STS #01', fullnessPercentage: 88, requestedAmountTons: 12.0, priority: 'URGENT', waitingTimeHours: 1.5, status: 'PENDING' },
    { id: 'TREQ-702', stsId: 'sts-2', stsName: 'Banani STS #02', fullnessPercentage: 79, requestedAmountTons: 10.0, priority: 'HIGH', waitingTimeHours: 0.8, status: 'PENDING' },
    { id: 'TREQ-703', stsId: 'sts-3', stsName: 'Uttara STS #01', fullnessPercentage: 72, requestedAmountTons: 8.5, priority: 'NORMAL', waitingTimeHours: 0.3, status: 'PENDING' },
  ],
  truckFleet: [
    { truckId: 'TRUCK-101', capacityTons: 15, currentLoadTons: 0, remainingCapacityTons: 15, currentLocation: 'Landfill Depot', drivingHoursUsed: 3.5, remainingDrivingHours: 4.5, estimatedFuelLiters: 45, status: 'AVAILABLE' },
    { truckId: 'TRUCK-102', capacityTons: 12, currentLoadTons: 12, remainingCapacityTons: 0, currentLocation: 'En route to Aminbazar', drivingHoursUsed: 5.0, remainingDrivingHours: 3.0, estimatedFuelLiters: 38, status: 'EN_ROUTE' },
    { truckId: 'TRUCK-103', capacityTons: 15, currentLoadTons: 0, remainingCapacityTons: 15, currentLocation: 'Banani STS #02', drivingHoursUsed: 7.2, remainingDrivingHours: 0.8, estimatedFuelLiters: 60, status: 'OFF_DUTY' },
  ],
  recommendedTruck: {
    truckId: 'TRUCK-101',
    capacityScore: 95,
    distanceScore: 90,
    drivingHourScore: 98,
    fuelEfficiencyScore: 92,
    estimatedTripMinutes: 45,
    recommendationScore: 94,
    reason: 'Optimal 15-ton capacity match for Gulshan STS request with 4.5 remaining driving hours and nearest location.',
  },
};

/**
 * Note: Manual Pedal Vans show NO fuel usage!
 */
export const MOCK_AREA_HEAD_DATA: AreaHeadDashboardData = {
  registeredHouses: 1450,
  pendingPickups: 18,
  activeManualVans: 6,
  delayedPickups: 2,
  stsFullnessPercentage: 84,
  openComplaints: 3,
  vanPerformance: [
    { vanId: 'VAN-GUL-01', driverName: 'Karim Mia', completedPickups: 14, dailyTrips: 1, currentLoadKg: 280, loadUtilizationPercent: 70, totalDistanceKm: 6.2, avgCollectionMinutes: 4.5, status: 'COLLECTING' },
    { vanId: 'VAN-GUL-02', driverName: 'Sujon Ahmed', completedPickups: 18, dailyTrips: 2, currentLoadKg: 360, loadUtilizationPercent: 90, totalDistanceKm: 8.5, avgCollectionMinutes: 3.8, status: 'RETURNING' },
    { vanId: 'VAN-GUL-03', driverName: 'Abul Kalam', completedPickups: 12, dailyTrips: 1, currentLoadKg: 310, loadUtilizationPercent: 77, totalDistanceKm: 5.1, avgCollectionMinutes: 5.0, status: 'COLLECTING' },
  ],
  rewardSummary: {
    participatingHouseholds: 1120,
    properSeparationRatePercent: 86,
    rewardReceivers: 450,
    longestStreakDays: 28,
    suspiciousRewardEntries: 1,
  },
};

export const MOCK_MAYOR_DATA: MayorDashboardData = {
  totalHouses: 28500,
  activePickupRequests: 142,
  totalManualVans: 85,
  nearFullSTSs: 4,
  activeTruckTrips: 18,
  wasteCollectedTodayTons: 285.4,
  landfillWasteReceivedTons: 240.0,
  pendingComplaints: 9,
  wasteDifferenceAlerts: 3,
  rewardParticipationRatePercent: 78,
  mapMarkers: [
    { id: 'm-1', type: 'STS', name: 'Gulshan STS #01', lat: 23.7925, lng: 90.4078, status: '88% Full' },
    { id: 'm-2', type: 'STS', name: 'Banani STS #02', lat: 23.7937, lng: 90.4066, status: '79% Full' },
    { id: 'm-3', type: 'LANDFILL', name: 'Aminbazar Central Landfill', lat: 23.7806, lng: 90.3204, status: 'OPERATIONAL' },
    { id: 'm-4', type: 'VAN', name: 'VAN-GUL-01 (Pedal Van)', lat: 23.791, lng: 90.408, status: 'Collecting' },
    { id: 'm-5', type: 'TRUCK', name: 'TRUCK-102 (Motorized)', lat: 23.785, lng: 90.36, status: 'En route' },
  ],
  userAccountsSummary: [
    { role: 'HOUSE_OWNER', activeCount: 28200 },
    { role: 'VAN_DRIVER', activeCount: 85 },
    { role: 'STS_MANAGER', activeCount: 24 },
    { role: 'LANDFILL_MANAGER', activeCount: 8 },
    { role: 'AREA_HEAD', activeCount: 36 },
    { role: 'MAYOR', activeCount: 2 },
  ],
};
