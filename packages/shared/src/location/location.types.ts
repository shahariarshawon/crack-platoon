import { z } from 'zod';
import { LocationPingSchema, GeocodeQuerySchema, ReverseGeocodeQuerySchema } from './location.schema.js';

export type LocationPingDto = z.infer<typeof LocationPingSchema>;
export type GeocodeQueryDto = z.infer<typeof GeocodeQuerySchema>;
export type ReverseGeocodeQueryDto = z.infer<typeof ReverseGeocodeQuerySchema>;

export type GeocodingResultDto = {
  label: string;
  latitude: number;
  longitude: number;
  confidence?: number;
  locality?: string;
  district?: string;
};
