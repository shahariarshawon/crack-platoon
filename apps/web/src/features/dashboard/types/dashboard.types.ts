export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'pickup' | 'reward' | 'complaint' | 'capacity' | 'truck' | 'discrepancy';
  isRead: boolean;
  createdAt: string;
}

export interface HouseOwnerDashboardData {
  currentPickupStatus: {
    id: string;
    houseNo: string;
    wasteType: string;
    estimatedKg: number;
    status: 'WAITING' | 'ASSIGNED' | 'APPROACHING' | 'COLLECTED' | 'COMPLETED' | 'IN_PROGRESS';
    vanId?: string;
    driverName?: string;
    updatedAt: string;
  };
  rewards: {
    totalPoints: number;
    streakDays: number;
    nextTargetPoints: number;
    pointsRemaining: number;
  };
  latestPickup: {
    id: string;
    wasteType: string;
    date: string;
    qrVerified: boolean;
    separationVerified: boolean;
  };
  complaintsSummary: {
    open: number;
    inProgress: number;
    resolved: number;
  };
  timeline: Array<{
    step: string;
    time: string;
    completed: boolean;
  }>;
  recentHistory: Array<{
    id: string;
    date: string;
    wasteType: string;
    kgCollected: number;
    pointsEarned: number;
    status: string;
  }>;
}

export interface VanDriverDashboardData {
  pendingRequestsCount: number;
  currentLoadKg: number;
  maxCapacityKg: number;
  remainingCapacityKg: number;
  todayCompletedTrips: number;
  maxTripsPerDay: number;
  vanStatus: 'IDLE' | 'COLLECTING' | 'FULL' | 'RETURNING_TO_STS';
  assignedSTS: {
    id: string;
    name: string;
    distanceKm: number;
  };
  pendingRequests: Array<{
    id: string;
    houseId: string;
    address: string;
    area: string;
    requestTime: string;
    waitingMinutes: number;
    wasteType: string;
    distanceKm: number;
    priority: 'HIGH' | 'MEDIUM' | 'NORMAL';
    status: string;
  }>;
  currentRoute: Array<{
    stopOrder: number;
    houseId: string;
    address: string;
    kg: number;
  }>;
}

export interface STSManagerDashboardData {
  currentWasteTons: number;
  maxCapacityTons: number;
  fullnessPercentage: number;
  availableCapacityTons: number;
  incomingVansCount: number;
  pendingTruckRequestsCount: number;
  incomingVans: Array<{
    vanId: string;
    driverName: string;
    reportedLoadKg: number;
    etaMinutes: number;
    completedPickups: number;
    status: string;
  }>;
  recentWasteVerifications: Array<{
    id: string;
    vanId: string;
    driverName: string;
    reportedKg: number;
    actualKg: number;
    differenceKg: number;
    verificationStatus: 'MATCHED' | 'DISCREPANCY' | 'PENDING';
    arrivalTime: string;
  }>;
  discrepancyAlerts: number;
}

export interface LandfillManagerDashboardData {
  pendingSTSRequestsCount: number;
  availableTrucksCount: number;
  activeTruckTripsCount: number;
  todayReceivedTons: number;
  trucksNearDrivingLimitCount: number;
  discrepancyAlertsCount: number;
  stsRequests: Array<{
    id: string;
    stsId: string;
    stsName: string;
    fullnessPercentage: number;
    requestedAmountTons: number;
    priority: 'URGENT' | 'HIGH' | 'NORMAL';
    waitingTimeHours: number;
    status: string;
  }>;
  truckFleet: Array<{
    truckId: string;
    capacityTons: number;
    currentLoadTons: number;
    remainingCapacityTons: number;
    currentLocation: string;
    drivingHoursUsed: number;
    remainingDrivingHours: number;
    estimatedFuelLiters: number;
    status: 'AVAILABLE' | 'EN_ROUTE' | 'LOADING' | 'OFF_DUTY';
  }>;
  recommendedTruck: {
    truckId: string;
    capacityScore: number;
    distanceScore: number;
    drivingHourScore: number;
    fuelEfficiencyScore: number;
    estimatedTripMinutes: number;
    recommendationScore: number;
    reason: string;
  };
}

export interface AreaHeadDashboardData {
  registeredHouses: number;
  pendingPickups: number;
  activeManualVans: number;
  delayedPickups: number;
  stsFullnessPercentage: number;
  openComplaints: number;
  vanPerformance: Array<{
    vanId: string;
    driverName: string;
    completedPickups: number;
    dailyTrips: number;
    currentLoadKg: number;
    loadUtilizationPercent: number;
    totalDistanceKm: number;
    avgCollectionMinutes: number;
    status: string;
  }>;
  rewardSummary: {
    participatingHouseholds: number;
    properSeparationRatePercent: number;
    rewardReceivers: number;
    longestStreakDays: number;
    suspiciousRewardEntries: number;
  };
}

export interface MayorDashboardData {
  totalHouses: number;
  activePickupRequests: number;
  totalManualVans: number;
  nearFullSTSs: number;
  activeTruckTrips: number;
  wasteCollectedTodayTons: number;
  landfillWasteReceivedTons: number;
  pendingComplaints: number;
  wasteDifferenceAlerts: number;
  rewardParticipationRatePercent: number;
  mapMarkers: Array<{
    id: string;
    type: 'STS' | 'LANDFILL' | 'VAN' | 'TRUCK';
    name: string;
    lat: number;
    lng: number;
    status: string;
  }>;
  userAccountsSummary: Array<{
    role: string;
    activeCount: number;
  }>;
}
