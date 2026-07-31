import type { WasteType } from './pickup.schema.js';

export interface PickupDto {
  id: string;
  houseId: string;
  status: string;
  wasteType: WasteType;
  estimatedKg: number;
  createdAt: string;
}
