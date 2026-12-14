import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GeneratedItinerary } from "@trips/shared";

// In-memory stand-in for the Place table, so this test needs no database.
const store = new Map<string, { id: string; lat: number; lng: number }>();
vi.mock("@trips/db", () => ({
  prisma: {
    place: {
      findUnique: async ({ where }: { where: { queryKey: string } }) => store.get(where.queryKey) ?? null,
      create: async ({ data }: { data: { queryKey: string; lat: number; lng: number } }) => {
        const row = { id: `p${store.size + 1}`, lat: data.lat, lng: data.lng };
        store.set(data.queryKey, row);
        return row;
      },
    },
  },
}));

const { verifyAndEnrich } = await import("../src/places/enrich");
const { haversineKm, estimateTravelMinutes } = await import("../src/places/geo");

const plan: GeneratedItinerary = {
  style: "balanced",
  title: "t",
  summary: "s",
  totalCostMinInr: 100,
  totalCostMaxInr: 200,
  days: [
    {
      dayNumber: 1,
      title: "Day 1",
      stops: [
        { name: "Key Monastery", durationMin: 60, costEstimateInr: 100 },
        { name: "Kibber", durationMin: 60, costEstimateInr: 100 },
        { name: "Made Up Place", durationMin: 60, costEstimateInr: 0 },
      ],
    },
  ],
};

const known: Record<string, { lat: number; lng: number }> = {
  "key monastery, spiti": { lat: 32.2987, lng: 78.0113 },
  "kibber, spiti": { lat: 32.3303, lng: 78.0087 },
};
const lookupFn = vi.fn(async (q: string) => {
  const hit = known[q.toLowerCase()];
  return hit ? { name: q, ...hit } : null;
});
const lookup = { provider: "fake", lookup: lookupFn };

beforeEach(() => {
  store.clear();
  lookupFn.mockClear();
});

describe("verifyAndEnrich", () => {
  it("verifies found places, flags unknown ones and adds distance and rough travel time", async () => {
    const out = await verifyAndEnrich(plan, "Spiti", lookup);
    const [a, b, c] = out.days[0]!.stops;
    expect(a).toMatchObject({ verified: true, lat: 32.2987 });
    expect(b?.verified).toBe(true);
    expect(c).toMatchObject({ verified: false, lat: undefined });
    expect(a?.distanceKmFromPrev).toBeUndefined();
    expect(b?.distanceKmFromPrev).toBeGreaterThan(3);
    expect(b?.distanceKmFromPrev).toBeLessThan(4);
    expect(b?.travelMinFromPrev).toBeGreaterThanOrEqual(5);
    expect(c?.distanceKmFromPrev).toBeUndefined(); // no coordinates, so no distance
  });

  it("uses the saved place instead of asking the provider again", async () => {
    await verifyAndEnrich(plan, "Spiti", lookup);
    expect(lookupFn).toHaveBeenCalledTimes(3);
    lookupFn.mockClear();
    await verifyAndEnrich(plan, "Spiti", lookup);
    expect(lookupFn).toHaveBeenCalledTimes(1); // only the place that was never found
  });

  it("rejects a plan where no place can be verified", async () => {
    const nothing = { provider: "fake", lookup: async () => null };
    await expect(verifyAndEnrich(plan, "Spiti", nothing)).rejects.toThrow(/None of the suggested places/);
  });

  it("keeps stops unverified when no provider is configured", async () => {
    const out = await verifyAndEnrich(plan, "Spiti", null);
    expect(out.days[0]!.stops.every((s) => s.verified === false)).toBe(true);
  });
});

describe("geo helpers", () => {
  it("computes straight-line distance", () => {
    const km = haversineKm({ lat: 28.6139, lng: 77.209 }, { lat: 19.076, lng: 72.8777 }); // Delhi to Mumbai
    expect(km).toBeGreaterThan(1100);
    expect(km).toBeLessThan(1200);
  });
  it("never estimates less than 5 minutes", () => {
    expect(estimateTravelMinutes(0.1)).toBe(5);
    expect(estimateTravelMinutes(35)).toBe(60);
  });
});
