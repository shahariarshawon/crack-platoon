import type { WasteType } from './pickup.schema.js';

export type PickupStatus = 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface PickupDto {
  id: string;
  houseId: string;
  houseNo: string;
  address: string;
  requesterId: string;
  requesterName: string;
  wasteType: WasteType;
  estimatedKg: number;
  status: PickupStatus;
  notes?: string | null;
  vanId?: string | null;
  driverName?: string | null;
  createdAt: string;
  updatedAt: string;
}
