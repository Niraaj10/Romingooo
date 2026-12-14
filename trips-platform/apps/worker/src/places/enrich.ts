import { prisma } from "@trips/db";
import type { GeneratedDay, GeneratedItinerary, GeneratedStop } from "@trips/shared";
import { estimateTravelMinutes, haversineKm } from "./geo";
import type { PlaceLookup } from "./lookup";

export interface EnrichedStop extends GeneratedStop {
  placeId?: string;
  verified: boolean;
  distanceKmFromPrev?: number;
  travelMinFromPrev?: number;
}
export interface EnrichedDay extends Omit<GeneratedDay, "stops"> {
  stops: EnrichedStop[];
}
export interface EnrichedItinerary extends Omit<GeneratedItinerary, "days"> {
  days: EnrichedDay[];
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Looks a place up in our own table first (free), then with the provider, and saves what it finds. */
async function resolvePlace(name: string, destination: string, lookup: PlaceLookup) {
  const queryKey = `${lookup.provider}|${norm(name)}|${norm(destination)}`;
  const cached = await prisma.place.findUnique({ where: { queryKey } });
  if (cached) return cached;
  const hit = await lookup.lookup(`${name}, ${destination}`);
  if (!hit) return null;
  try {
    return await prisma.place.create({
      data: { queryKey, provider: lookup.provider, externalPlaceId: hit.externalPlaceId, name: hit.name, lat: hit.lat, lng: hit.lng, category: hit.category, verifiedAt: new Date() },
    });
  } catch {
    // Another job saved the same place at the same time.
    return prisma.place.findUnique({ where: { queryKey } });
  }
}

/**
 * Checks each stop against a places service (FR-AI-7) and adds distance and rough travel
 * time between consecutive stops (FR-AI-8). Without a lookup, stops are kept but marked
 * unverified. With one, stops that cannot be found are flagged unverified and lose any
 * model-supplied coordinates; if NO stop can be verified the plan is rejected.
 */
export async function verifyAndEnrich(plan: GeneratedItinerary, destination: string, lookup: PlaceLookup | null): Promise<EnrichedItinerary> {
  const days: EnrichedDay[] = [];
  let verifiedCount = 0;

  for (const day of plan.days) {
    const stops: EnrichedStop[] = [];
    for (const stop of day.stops) {
      let enriched: EnrichedStop = { ...stop, verified: false };
      if (lookup) {
        const place = await resolvePlace(stop.name, destination, lookup);
        enriched = place
          ? { ...stop, lat: place.lat, lng: place.lng, placeId: place.id, verified: true }
          : { ...stop, lat: undefined, lng: undefined, verified: false };
        if (place) verifiedCount++;
      }
      const prev = stops[stops.length - 1];
      if (prev?.lat !== undefined && prev.lng !== undefined && enriched.lat !== undefined && enriched.lng !== undefined) {
        const km = Math.round(haversineKm({ lat: prev.lat, lng: prev.lng }, { lat: enriched.lat, lng: enriched.lng }) * 10) / 10;
        enriched.distanceKmFromPrev = km;
        enriched.travelMinFromPrev = estimateTravelMinutes(km);
      }
      stops.push(enriched);
    }
    days.push({ ...day, stops });
  }

  if (lookup && verifiedCount === 0) throw new Error("None of the suggested places could be verified");
  return { ...plan, days };
}
