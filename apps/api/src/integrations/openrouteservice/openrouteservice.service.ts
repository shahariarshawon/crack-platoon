import { RouteDto, RouteStepDto } from '@smart-waste/shared';
import { ORSProfile, ORSRouteResponse } from './openrouteservice.types.js';
import { calculateHaversineDistanceMeters } from '../../utils/geo.utils.js';

const ORS_API_KEY = process.env.OPENROUTESERVICE_API_KEY;
const ORS_BASE_URL = process.env.OPENROUTESERVICE_BASE_URL || 'https://api.openrouteservice.org';
const TIMEOUT_MS = Number(process.env.OPENROUTESERVICE_TIMEOUT_MS || 10000);

const cacheMap = new Map<string, { data: RouteDto; expiresAt: number }>();

export class OpenRouteService {
  public static async getDirections(
    profile: ORSProfile,
    coordinates: [number, number][] // [lng, lat]
  ): Promise<RouteDto> {
    if (coordinates.length < 2) {
      throw new Error('At least 2 coordinate points required for directions');
    }

    const cacheKey = `${profile}:${JSON.stringify(coordinates)}`;
    const cached = cacheMap.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    if (!ORS_API_KEY) {
      return this.generateFallbackRoute(profile, coordinates);
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const response = await fetch(`${ORS_BASE_URL}/v2/directions/${profile}/geojson`, {
        method: 'POST',
        headers: {
          Authorization: ORS_API_KEY,
          'Content-Type': 'application/json',
          Accept: 'application/json, application/geo+json',
        },
        body: JSON.stringify({
          coordinates,
          elevation: false,
          instructions: true,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        console.warn(`ORS directions HTTP error ${response.status}, switching to fallback route`);
        return this.generateFallbackRoute(profile, coordinates);
      }

      const json = (await response.json()) as ORSRouteResponse;
      const feature = json.features?.[0];

      if (!feature) {
        return this.generateFallbackRoute(profile, coordinates);
      }

      const steps: RouteStepDto[] = [];
      if (feature.properties?.segments?.[0]?.steps) {
        for (const s of feature.properties.segments[0].steps) {
          steps.push({
            distanceMeters: s.distance,
            durationSeconds: s.duration,
            instruction: s.instruction || 'Continue on route',
            name: s.name,
          });
        }
      }

      const routeDto: RouteDto = {
        provider: 'OPENROUTESERVICE',
        profile,
        distanceMeters: Math.round(feature.properties.summary.distance),
        durationSeconds: Math.round(feature.properties.summary.duration),
        geometry: feature.geometry,
        steps,
        orderSource: 'PROVIDER_OPTIMIZED',
        generatedAt: new Date().toISOString(),
      };

      cacheMap.set(cacheKey, { data: routeDto, expiresAt: Date.now() + 60000 });
      return routeDto;
    } catch (err) {
      console.warn('ORS directions fetch failed, fallback used:', err);
      return this.generateFallbackRoute(profile, coordinates);
    }
  }

  private static generateFallbackRoute(
    profile: ORSProfile,
    coordinates: [number, number][]
  ): RouteDto {
    let totalDist = 0;
    for (let i = 0; i < coordinates.length - 1; i++) {
      const [lng1, lat1] = coordinates[i];
      const [lng2, lat2] = coordinates[i + 1];
      totalDist += calculateHaversineDistanceMeters(lat1, lng1, lat2, lng2);
    }

    const speedMps = profile === 'cycling-regular' ? 3.33 : 8.33;
    const durationSeconds = Math.round(totalDist / speedMps);

    return {
      provider: 'FALLBACK',
      profile,
      distanceMeters: Math.round(totalDist),
      durationSeconds,
      geometry: {
        type: 'LineString',
        coordinates,
      },
      steps: [
        {
          distanceMeters: Math.round(totalDist),
          durationSeconds,
          instruction: profile === 'cycling-regular' ? 'Follow pedal collection route' : 'Follow HGV truck route',
        },
      ],
      orderSource: 'LOCAL_FALLBACK',
      generatedAt: new Date().toISOString(),
    };
  }

  public static async geocode(text: string) {
    if (!text || text.length < 3) return [];
    if (!ORS_API_KEY) {
      return [
        {
          label: `${text}, Dhaka, Bangladesh`,
          latitude: 23.7925,
          longitude: 90.4078,
          confidence: 0.9,
          locality: 'Dhaka',
          district: 'Dhaka',
        },
      ];
    }

    try {
      const url = `${ORS_BASE_URL}/geocode/search?api_key=${ORS_API_KEY}&text=${encodeURIComponent(text)}&boundary.country=BGD&size=5`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = (await res.json()) as any;
      return (data.features || []).map((f: any) => ({
        label: f.properties.label,
        latitude: f.geometry.coordinates[1],
        longitude: f.geometry.coordinates[0],
        confidence: f.properties.confidence,
        locality: f.properties.locality || 'Dhaka',
        district: f.properties.county || 'Dhaka',
      }));
    } catch {
      return [];
    }
  }

  public static async reverseGeocode(latitude: number, longitude: number) {
    if (!ORS_API_KEY) {
      return {
        label: `Location near (${latitude.toFixed(4)}, ${longitude.toFixed(4)}), Dhaka`,
        latitude,
        longitude,
      };
    }

    try {
      const url = `${ORS_BASE_URL}/geocode/reverse?api_key=${ORS_API_KEY}&point.lat=${latitude}&point.lon=${longitude}&size=1`;
      const res = await fetch(url);
      if (!res.ok) return { label: 'Location in Dhaka', latitude, longitude };
      const data = (await res.json()) as any;
      const first = data.features?.[0];
      return {
        label: first?.properties?.label || `Dhaka (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
        latitude,
        longitude,
      };
    } catch {
      return { label: `Dhaka (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`, latitude, longitude };
    }
  }
}
