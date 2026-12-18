import { CREATOR_EXPEDITIONS, TripsMarketplaceSection } from "@/components/trip";


export const dynamic = "force-dynamic";

export default async function TripsPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  let trips = CREATOR_EXPEDITIONS;

  try {
    const res = await fetch(`${apiUrl}/trips`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const items = Array.isArray(data) ? data : data.items ?? [];
      if (items.length > 0) {
        // Map your backend Trip rows to CreatorExpedition shape here
        trips = items;
      }
    }
  } catch {
    // falls back to static data if API is unreachable
  }

  return <TripsMarketplaceSection expeditions={trips} />;
}
