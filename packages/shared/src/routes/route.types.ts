import { z } from 'zod';
import { RouteRequestSchema } from './route.schema.js';

export type RouteRequestDto = z.infer<typeof RouteRequestSchema>;

export type RouteStepDto = {
  distanceMeters: number;
  durationSeconds: number;
  instruction: string;
  name?: string;
};

export type RouteDto = {
  provider: 'OPENROUTESERVICE' | 'FALLBACK';
  profile: 'cycling-regular' | 'driving-hgv';
  distanceMeters: number;
  durationSeconds: number;
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  steps: RouteStepDto[];
  orderSource: string;
  generatedAt: string;
};
