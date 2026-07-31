export interface ConnectionReadyPayload {
  userId: string;
  role: string;
  rooms: string[];
  connectedAt: string;
}

export interface LocationUpdatePayload {
  vanId?: string;
  truckId?: string;
  tripId?: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  capturedAt: string;
}

export interface LocationUpdateAck {
  accepted: boolean;
  reason?: string;
  serverTime: string;
}

export interface PickupEventPayload {
  pickupId: string;
  houseId: string;
  areaId: string;
  wasteType: string;
  estimatedKg?: number;
  status: string;
  requesterId: string;
  requesterName?: string;
  houseAddress?: string;
  updatedAt: string;
}

export interface VanStatusPayload {
  vanId: string;
  vanNo: string;
  status: string;
  currentLoadKg: number;
  maxLoadKg: number;
  areaId: string;
  stsId: string;
  tripCount?: number;
  updatedAt: string;
}

export interface VanLocationPayload {
  vanId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  updatedAt: string;
}

export interface STSCapacityPayload {
  stsId: string;
  name: string;
  code: string;
  areaId: string;
  currentWasteKg: number;
  capacityKg: number;
  availableCapacityKg: number;
  fullnessPercentage: number;
  status: 'NORMAL' | 'WARNING' | 'NEAR_FULL' | 'FULL';
  updatedAt: string;
}

export interface STSIncomingVanPayload {
  stsId: string;
  vanId: string;
  vanNo: string;
  currentLoadKg: number;
  driverName?: string;
  status: string;
  updatedAt: string;
}

export interface TruckRequestEventPayload {
  requestId: string;
  stsId: string;
  stsName?: string;
  requestedKg: number;
  urgency: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TruckStatusPayload {
  truckId: string;
  truckNo: string;
  status: string;
  currentLoadKg: number;
  capacityKg: number;
  landfillId: string;
  driverId?: string | null;
  driverName?: string;
  updatedAt: string;
}

export interface TruckLocationPayload {
  truckId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  updatedAt: string;
}

export interface ComplaintEventPayload {
  complaintId: string;
  title: string;
  category: string;
  status: string;
  userId: string;
  areaId?: string | null;
  comment?: string;
  updatedAt: string;
}

export interface RewardEventPayload {
  userId: string;
  balancePoints: number;
  totalEarned: number;
  pointsAdded?: number;
  description?: string;
  updatedAt: string;
}

export interface NotificationEventPayload {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  relatedEntityType?: string;
  relatedEntityId?: string;
  isRead: boolean;
  createdAt: string;
}
