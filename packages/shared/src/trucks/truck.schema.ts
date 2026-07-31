import { z } from 'zod';

export const dispatchTruckSchema = z.object({
  truckRequestId: z.string().min(1, 'Truck Request ID is required'),
});

export type DispatchTruckInput = z.infer<typeof dispatchTruckSchema>;

export const receiveTruckAtLandfillSchema = z.object({
  truckTripId: z.string().min(1, 'Truck Trip ID is required'),
  actualReceivedAmount: z.number().positive('Received weight must be positive'),
  entryTime: z.string().optional(),
  note: z.string().optional(),
});

export type ReceiveTruckAtLandfillInput = z.infer<typeof receiveTruckAtLandfillSchema>;
