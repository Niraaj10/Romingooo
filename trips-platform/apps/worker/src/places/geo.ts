const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

/** Straight-line distance in kilometres between two coordinates. */
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Rough travel time: straight-line distance at an average 35 km/h, at least 5 minutes.
 * This is an estimate only. Replace it with a routing service for real road times (FR-AI-8).
 */
export function estimateTravelMinutes(km: number): number {
  return Math.max(5, Math.round((km / 35) * 60));
}
