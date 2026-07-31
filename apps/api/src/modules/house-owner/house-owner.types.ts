import type { PickupStatus, WasteType } from '@prisma/client';

export interface HouseItemResponse {
  id: string;
  houseNo: string;
  holdingNo: string;
  address: string;
  area: {
    id: string;
    name: string;
    code: string;
  };
  qrCode?: {
    id: string;
    code: string;
    qrImage?: string | null;
  } | null;
}

export interface PickupRequestResponse {
  id: string;
  houseId: string;
  houseNumber: string;
  wasteType: WasteType;
  estimatedKg: number;
  status: PickupStatus;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AIClassificationResult {
  wasteType: WasteType;
  confidence: number;
  description: string;
  recommendations: string[];
}
