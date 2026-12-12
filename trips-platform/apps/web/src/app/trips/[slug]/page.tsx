// import type { Metadata } from "next";
// import { notFound } from "next/navigation";
// import { fetchTrip } from "@/lib-api";
// import { BookButton } from "./BookButton";

// type Props = { params: Promise<{ slug: string }> };

// // Server-rendered metadata is what gives rich link previews on WhatsApp and social apps (FR-PAGE-3).
// export async function generateMetadata({ params }: Props): Promise<Metadata> {
//   const { slug } = await params;
//   const trip = await fetchTrip(slug);
//   if (!trip) return { title: "Trip not found" };
//   const description = `${trip.destination} · from ₹${trip.pricePerSlotInr.toLocaleString("en-IN")} per slot · ${trip.slotsLeft} slots left`;
//   return {
//     title: trip.title,
//     description,
//     openGraph: { title: trip.title, description, type: "website" },
//   };
// }

// export default async function TripPage({ params }: Props) {
//   const { slug } = await params;
//   const trip = await fetchTrip(slug);
//   if (!trip) notFound();

//   const dates = `${new Date(trip.startDate).toLocaleDateString("en-IN")} to ${new Date(trip.endDate).toLocaleDateString("en-IN")}`;
//   const soldOut = trip.soldOut || !trip.whatsappUrl;

//   return (
//     <main>
//       <h1>{trip.title}</h1>
//       <p>
//         {trip.destination} · {dates} · by @{trip.creator.handle}
//       </p>
//       <p>
//         ₹{trip.pricePerSlotInr.toLocaleString("en-IN")} per slot · {trip.slotsLeft} slots left
//       </p>
//       <p>{trip.description}</p>
//       {/* TODO: itinerary days, cost breakdown, creator terms (FR-PAGE-2) */}
//       {soldOut ? <strong>Sold out</strong> : <BookButton tripId={trip.id} href={trip.whatsappUrl!} />}
//     </main>
//   );
// }

import { notFound } from "next/navigation";
import {
  fetchExpeditionBySlug,
  getExpeditionBySlug,
  TripDetailSection,
} from "@/components/trip";

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trip = (await fetchExpeditionBySlug(slug)) ?? getExpeditionBySlug(slug);
  if (!trip) notFound();

  const isExternalImg = trip.image.startsWith("http");

  return (
    <TripDetailSection
      trip={trip}
      assetBase={isExternalImg ? "" : undefined}
    />
  );
}
