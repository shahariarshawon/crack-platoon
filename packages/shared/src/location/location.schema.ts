import { z } from 'zod';

export const LocationPingSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().min(0).optional(),
  heading: z.number().min(0).max(360).optional(),
  speed: z.number().min(0).optional(),
  vanId: z.string().optional(),
  truckId: z.string().optional(),
  tripId: z.string().optional(),
  capturedAt: z.string().optional(),
});

export const GeocodeQuerySchema = z.object({
  text: z.string().min(3),
  limit: z.number().int().min(1).max(10).default(5),
});

export const ReverseGeocodeQuerySchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
