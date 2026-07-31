export type ORSProfile = 'cycling-regular' | 'driving-hgv';

export interface ORSRouteRequest {
  profile: ORSProfile;
  coordinates: [number, number][]; // [longitude, latitude]
}

export interface ORSRouteResponse {
  features: {
    geometry: {
      type: 'LineString';
      coordinates: [number, number][];
    };
    properties: {
      summary: {
        distance: number; // meters
        duration: number; // seconds
      };
      segments?: {
        distance: number;
        duration: number;
        steps: {
          distance: number;
          duration: number;
          instruction: string;
          name: string;
        }[];
      }[];
    };
  }[];
}
