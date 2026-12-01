export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** Shape of GET /trips/:slug used by the trip page. Trim to what the page needs. */
export interface PublicTrip {
  id: string;
  slug: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  description: string;
  pricePerSlotInr: number;
  slotsLeft: number;
  status: "PUBLISHED" | "SOLD_OUT";
  soldOut: boolean;
  /** Ready-made wa.me link with the booking message, or null when sold out (built by the API). */
  whatsappUrl: string | null;
  creator: { handle: string; bio: string | null };
}

export async function fetchTrip(slug: string): Promise<PublicTrip | null> {
  const res = await fetch(`${API_URL}/trips/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return (await res.json()) as PublicTrip;
}
