import { z } from 'zod';
import { HouseQRPayloadSchema, QRConfirmSchema, RotateQRSchema } from './qr.schema.js';

export type HouseQRPayload = z.infer<typeof HouseQRPayloadSchema>;
export type QRConfirmDto = z.infer<typeof QRConfirmSchema>;
export type RotateQRDto = z.infer<typeof RotateQRSchema>;

export type HouseQRCodeDto = {
  id: string;
  houseId: string;
  publicCode: string;
  version: number;
  isActive: boolean;
  qrDataUrl?: string;
  houseNo?: string;
  holdingNo?: string;
  address?: string;
  areaName?: string;
  createdAt: string;
  updatedAt: string;
};
