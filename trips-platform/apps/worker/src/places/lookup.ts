import { env } from "../env";

export interface PlaceHit {
  name: string;
  lat: number;
  lng: number;
  externalPlaceId?: string;
  category?: string;
}

export interface PlaceLookup {
  provider: string;
  lookup(query: string): Promise<PlaceHit | null>;
}

/**
 * Geoapify geocoding (OpenStreetMap data). NOT TESTED against the live API: the build
 * environment had no internet access. Check the request and response shapes against the
 * current Geoapify docs and its terms on storing results before relying on this.
 */
export class GeoapifyLookup implements PlaceLookup {
  readonly provider = "geoapify";
  constructor(private readonly apiKey: string) {}

  async lookup(query: string): Promise<PlaceHit | null> {
    const url = new URL("https://api.geoapify.com/v1/geocode/search");
    url.searchParams.set("text", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");
    url.searchParams.set("filter", "countrycode:in");
    url.searchParams.set("apiKey", this.apiKey);
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`Places lookup failed with status ${res.status}`);
    const body = (await res.json()) as { results?: { lat?: number; lon?: number; place_id?: string; name?: string; formatted?: string; category?: string }[] };
    const hit = body.results?.[0];
    if (!hit || typeof hit.lat !== "number" || typeof hit.lon !== "number") return null;
    return { name: hit.name ?? hit.formatted ?? query, lat: hit.lat, lng: hit.lon, externalPlaceId: hit.place_id, category: hit.category };
  }
}

export function createPlaceLookup(): PlaceLookup | null {
  if (env.PLACES_PROVIDER === "none") return null;
  if (!env.GEOAPIFY_API_KEY) throw new Error("GEOAPIFY_API_KEY is required when PLACES_PROVIDER=geoapify");
  return new GeoapifyLookup(env.GEOAPIFY_API_KEY);
}
