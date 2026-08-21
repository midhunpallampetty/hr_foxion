/**
 * Geographic location calculations and validation using the Haversine formula.
 */

// Earth radius in meters
const EARTH_RADIUS_METERS = 6371000;

/**
 * Calculates the great-circle distance between two points on the Earth's surface in meters.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (angle: number) => (angle * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const radLat1 = toRad(lat1);
  const radLat2 = toRad(lat2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(radLat1) * Math.cos(radLat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = EARTH_RADIUS_METERS * c;
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

/**
 * Validates whether coordinates fall within an office radius.
 */
export function isWithinOfficeRadius(
  empLat: number,
  empLon: number,
  officeLat: number,
  officeLon: number,
  allowedRadiusMeters: number = 20
): { isWithin: boolean; distanceMeters: number } {
  const distanceMeters = calculateHaversineDistance(empLat, empLon, officeLat, officeLon);
  return {
    isWithin: distanceMeters <= allowedRadiusMeters,
    distanceMeters,
  };
}

/**
 * Validates GPS accuracy returned by the browser.
 * Rejects accuracy worse than 50 meters for anti-spoofing / accuracy requirement.
 */
export function isLocationAccuracyAcceptable(accuracyMeters: number, maxAllowedAccuracy: number = 50): boolean {
  return accuracyMeters > 0 && accuracyMeters <= maxAllowedAccuracy;
}
