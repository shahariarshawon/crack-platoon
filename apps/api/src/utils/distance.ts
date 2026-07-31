export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculates the great-circle distance between two points using the Haversine formula.
 * @returns Distance in kilometers
 */
export const calculateDistanceKm = (
  coord1: Coordinates,
  coord2: Coordinates,
): number => {
  const EARTH_RADIUS_KM = 6371;

  const dLat = toRadians(coord2.latitude - coord1.latitude);
  const dLon = toRadians(coord2.longitude - coord1.longitude);

  const lat1Rad = toRadians(coord1.latitude);
  const lat2Rad = toRadians(coord2.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) *
      Math.sin(dLon / 2) *
      Math.cos(lat1Rad) *
      Math.cos(lat2Rad);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return parseFloat((EARTH_RADIUS_KM * c).toFixed(2));
};

export const calculateDistanceMeters = (
  coord1: Coordinates,
  coord2: Coordinates,
): number => {
  return Math.round(calculateDistanceKm(coord1, coord2) * 1000);
};

const toRadians = (degrees: number): number => {
  return (degrees * Math.PI) / 180;
};
