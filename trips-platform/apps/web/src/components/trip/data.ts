import { DEFAULT_ASSET_BASE } from "../landing/data";
import type { CreatorExpedition } from "./types";


const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000";

// export async function fetchExpeditionBySlug(
//   slug: string
// ): Promise<CreatorExpedition | null> {
//   try {
//     const res = await fetch(`${API_BASE}/trips/${encodeURIComponent(slug)}`, {
//       cache: "no-store",
//     });
//     if (!res.ok) return null;

//     const json = await res.json();
//     const raw = json?.data ?? json;

//     const start = raw.startDate ? new Date(raw.startDate) : null;
//     const end = raw.endDate ? new Date(raw.endDate) : null;
//     const days =
//       start && end
//         ? Math.max(
//             1,
//             Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
//           )
//         : 5;

//     const totalSpots = Number(raw.totalSlots ?? 12);
//     const spotsLeft = Number(raw.slotsLeft ?? totalSpots);
//     const costs = Array.isArray(raw.costs) ? raw.costs : [];
//     const daysList = raw.itineraries?.[0]?.days ?? [];
//     const handle = String(raw.creator?.handle ?? "creator");
//     const destination = String(raw.destination ?? "India");

//     return {
//       id: String(raw.id),
//       slug: String(raw.slug),
//       title: String(raw.title ?? "Expedition"),
//       region: destination,
//       category: "Coastal",
//       difficulty: "Moderate",
//       days,
//       nextDeparture: start
//         ? start.toLocaleDateString("en-IN", {
//             day: "2-digit",
//             month: "short",
//             year: "numeric",
//           })
//         : "Upcoming",
//       priceInr: Number(raw.pricePerSlotInr ?? 0),
//       spotsLeft,
//       totalSpots,
//       image:
//         raw.media?.[0]?.url ??
//         "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
//       summary:
//         raw.summary ??
//         `Small-group expedition to ${destination} hosted directly by @${handle} with 0% commission.`,
//       creator: {
//         name: `@${handle}`,
//         handle: `@${handle}`,
//         bio:
//           raw.creator?.bio ??
//           "Curating small-group community expeditions with transparent pricing.",
//         tripsLed: 1,
//         followers: raw.creator?.followers ? `${raw.creator.followers}` : "Host",
//       },
//       itinerary:
//         daysList.length > 0
//           ? daysList.map((d: { dayNumber: number; title: string; notes?: string }) => ({
//               day: d.dayNumber,
//               title: d.title,
//               detail: d.notes ?? "",
//             }))
//           : [
//               {
//                 day: 1,
//                 title: `Arrival in ${destination}`,
//                 detail: "Meet the group, host briefing, and evening orientation.",
//               },
//             ],
//       inclusions:
//         costs.filter((c: { included?: boolean }) => c.included !== false).map((c: { label: string }) => c.label) ||
//         ["All-inclusive Expedition Package"],
//       exclusions:
//         costs
//           .filter((c: { included?: boolean }) => c.included === false)
//           .map((c: { label: string }) => c.label),
//     } as CreatorExpedition;
//   } catch {
//     return null;
//   }
// }


export async function fetchExpeditionBySlug(
  slug: string
): Promise<CreatorExpedition | null> {
  try {
    const res = await fetch(`${API_BASE}/trips/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;

    const json = await res.json();
    const raw = json?.data ?? json;

    const start = raw.startDate ? new Date(raw.startDate) : null;
    const end = raw.endDate ? new Date(raw.endDate) : null;
    const days =
      start && end
        ? Math.max(
            1,
            Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
          )
        : 5;

    const totalSpots = Number(raw.totalSlots ?? 12);
    const spotsLeft = Number(raw.slotsLeft ?? totalSpots);
    const costs = Array.isArray(raw.costs) ? raw.costs : [];
    const daysList = raw.itineraries?.[0]?.days ?? [];
    const handle = String(raw.creator?.handle ?? "creator");
    const destination = String(raw.destination ?? "India");

    const includedList = costs
      .filter((c: { included?: boolean }) => c.included !== false)
      .map((c: { label: string }) => c.label);

    const excludedList = costs
      .filter((c: { included?: boolean }) => c.included === false)
      .map((c: { label: string }) => c.label);

    const mappedItinerary =
      daysList.length > 0
        ? daysList.map(
            (d: {
              dayNumber: number;
              title: string;
              notes?: string | null;
              stops?: Array<{ name: string; startTime?: string | null }>;
            }) => {
              const stopSummary =
                Array.isArray(d.stops) && d.stops.length > 0
                  ? d.stops
                      .map((s) =>
                        s.startTime ? `${s.startTime} · ${s.name}` : s.name
                      )
                      .join(" → ")
                  : "";

              return {
                day: d.dayNumber,
                title: d.title,
                detail: [d.notes, stopSummary].filter(Boolean).join(" — "),
              };
            }
          )
        : Array.from({ length: days }, (_, idx) => ({
            day: idx + 1,
            title:
              idx === 0
                ? `Arrival in ${destination} & Group Briefing`
                : idx === days - 1
                ? `Morning Checkout & Departure from ${destination}`
                : `Day ${idx + 1} · Exploring ${destination}`,
            detail:
              idx === 0
                ? "Meet your host, check in to base stay, and evening group orientation."
                : idx === days - 1
                ? "Breakfast with the crew, wrap-up session, and onward departure."
                : raw.summary ||
                  `Guided local exploration, group activities, and handpicked stays across ${destination}.`,
          }));

    return {
      id: String(raw.id),
      slug: String(raw.slug),
      title: String(raw.title ?? "Expedition"),
      region: destination,
      category: "Coastal",
      difficulty: "Moderate",
      days,
      nextDeparture: start
        ? start.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "Upcoming",
      priceInr: Number(raw.pricePerSlotInr ?? 0),
      spotsLeft,
      totalSpots,
      image:
        raw.media?.[0]?.url ??
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80",
      summary:
        raw.summary ??
        `Small-group expedition to ${destination} hosted directly by @${handle} with 0% commission.`,
      creator: {
        name: `@${handle}`,
        handle: `@${handle}`,
        bio:
          raw.creator?.bio ??
          "Curating small-group community expeditions with transparent pricing.",
        tripsLed: 1,
        followers: raw.creator?.followers ? `${raw.creator.followers}` : "Host",
      },
      itinerary: mappedItinerary,
      inclusions:
        includedList.length > 0
          ? includedList
          : [
              `${Math.max(1, days - 1)} Nights handpicked group stays`,
              "Local transfers & guided experiences",
              `Hosted directly by @${handle} (0% platform fee)`,
            ],
      exclusions:
        excludedList.length > 0
          ? excludedList
          : [
              "Flights or train travel to the pickup point",
              "Personal expenses, tips & travel insurance",
            ],
    } as CreatorExpedition;
  } catch {
    return null;
  }
}



export const CREATOR_EXPEDITIONS: CreatorExpedition[] = [
  {
    id: "exp_spiti_01",
    slug: "winter-spiti-white-expedition",
    title: "White Spiti & Snow Leopard Trail",
    region: "Spiti Valley, Himachal",
    category: "Himalayas",
    image: "hero.webp",
    days: 7,
    priceInr: 18500,
    nextDeparture: "18 Jan 2027",
    spotsLeft: 3,
    totalSpots: 12,
    difficulty: "Moderate",
    summary:
      "Cross frozen rivers, stay in heated mud homestays in Langza & Kibber, and track Himalayan wildlife with a local spotter.",
    creator: {
      name: "Aarav Sharma",
      handle: "@mountainwithaarav",
      followers: "142K",
      tripsLed: 19,
      bio: "High-altitude filmmaker & Spiti expedition leader documenting Trans-Himalayan winter life since 2021.",
      whatsappNumber: "919876543210",
    },
    highlights: [
      "Key Monastery & Chicham Bridge at 13,596 ft",
      "Bortle Class 1 Milky Way astrophotography night in Langza",
      "Postcards from Hikkim (world's highest post office)",
    ],
    inclusions: [
      "6 nights in heated Spitian mud homestays",
      "Dedicated 4x4 Scorpio / Innova with snow chains",
      "Daily breakfast & home-cooked dinner",
      "Kibber wildlife spotter & oxygen cylinder backup",
    ],
    exclusions: [
      "Transit to/from Shimla pickup point",
      "Afternoon lunches & personal snacks",
      "Personal winter gear rentals",
    ],
    itinerary: [
      {
        day: 1,
        title: "Shimla to Kalpa via Kinnaur",
        detail: "Scenic Sutlej valley drive and Kinnaur Kailash sunset from Roghi.",
      },
      {
        day: 2,
        title: "Kalpa to Tabo via Nako & Gue",
        detail: "Visit Nako frozen lake, Gue Mummy, and 1,000-year-old Tabo caves.",
      },
      {
        day: 3,
        title: "Dhankar Cliff Gompa to Kaza",
        detail: "Explore Dhankar monastery and acclimatize at Kaza cafes.",
      },
      {
        day: 4,
        title: "Key, Kibber & Chicham Wildlife Circuit",
        detail: "Morning prayers at Key Monastery and ibex spotting near Kibber.",
      },
      {
        day: 5,
        title: "Hikkim, Komic & Langza Stargazing",
        detail: "Highest post office visit and night-sky photography in Langza.",
      },
      {
        day: 6,
        title: "Kaza to Rampur Return Leg",
        detail: "Begin descent along the Indo-Tibetan highway.",
      },
      {
        day: 7,
        title: "Rampur to Shimla Drop",
        detail: "Farewell breakfast and evening drop at Shimla.",
      },
    ],
  },
  {
    id: "exp_meghalaya_02",
    slug: "meghalaya-living-roots-caves",
    title: "Living Root Bridges & Canyon Caves",
    region: "Cherrapunji & Dawki, Meghalaya",
    category: "Northeast",
    image: "bento.webp",
    days: 5,
    priceInr: 14900,
    nextDeparture: "06 Feb 2027",
    spotsLeft: 4,
    totalSpots: 10,
    difficulty: "Moderate",
    summary:
      "Trek 3,500 steps to Nongriat's double-decker root bridges, kayak on crystal-clear Umngot waters, and camp above cloud-filled gorges.",
    creator: {
      name: "Rhea Sangma",
      handle: "@northeastuntold",
      followers: "98K",
      tripsLed: 14,
      bio: "Shillong-born storyteller curating low-impact community trails across Khasi and Jaintia hills.",
      whatsappNumber: "919876543211",
    },
    highlights: [
      "Nongriat Double-Decker Root Bridge & Rainbow Falls",
      "Guided Krem Chympe limestone cave exploration",
      "Glass-bottom kayaking in Shnongpdeng",
    ],
    inclusions: [
      "4 nights in boutique eco-stays & riverside camps",
      "Guwahati-to-Guwahati private Tempo Traveller",
      "Local Khasi trek & caving guides + permits",
      "All breakfasts & traditional Khasi welcome dinner",
    ],
    exclusions: [
      "Flights/trains to Guwahati",
      "Camera fees at waterfalls",
      "Lunches during transit days",
    ],
    itinerary: [
      {
        day: 1,
        title: "Guwahati to Cherrapunji via Umiam",
        detail: "Sunset at Nohkalikai Falls and check-in at cliffside cottages.",
      },
      {
        day: 2,
        title: "Nongriat Double-Decker & Rainbow Falls",
        detail: "Full-day jungle descent to living root bridges and turquoise pools.",
      },
      {
        day: 3,
        title: "Wei Sawdong & Mawlynnong to Shnongpdeng",
        detail: "Three-tiered waterfall stop before riverside camping.",
      },
      {
        day: 4,
        title: "Umngot Kayaking & Krang Suri Falls",
        detail: "Morning paddle on transparent waters and blue-lagoon swim.",
      },
      {
        day: 5,
        title: "Laitlum Canyons & Guwahati Drop",
        detail: "Sunrise above the amphitheater valley before return drive.",
      },
    ],
  },
  {
    id: "exp_gokarna_03",
    slug: "gokarna-five-beach-cliff-trail",
    title: "Gokarna 5-Beach Trail & Bioluminescence",
    region: "Gokarna & Honnavar, Karnataka",
    category: "Coastal",
    image: "hero.webp",
    days: 4,
    priceInr: 9800,
    nextDeparture: "22 Jan 2027",
    spotsLeft: 5,
    totalSpots: 14,
    difficulty: "Easy",
    summary:
      "Hike coastal headlands linking Belekan, Paradise, Half Moon, and Om beaches, paired with mangrove boating and sunset cliff sessions.",
    creator: {
      name: "Meera Nair",
      handle: "@coastlinesbymeera",
      followers: "84K",
      tripsLed: 22,
      bio: "Marine conservationist and slow-travel host leading Western Ghats & Konkan coastal circuits.",
      whatsappNumber: "919876543212",
    },
    highlights: [
      "Guided 5-beach coastal cliff hike",
      "Honnavar mangrove boardwalk & Sharavati backwaters",
      "Yana Caves monolith forest walk",
    ],
    inclusions: [
      "3 nights in beachside wooden cottages",
      "All local transfers & ferry crossings",
      "Daily coastal breakfast & seafood/veg beach BBQ",
      "Guided beach trail & Yana forest entry",
    ],
    exclusions: [
      "Train/bus tickets to Gokarna Road",
      "Surfing lesson add-ons",
      "Personal beverages",
    ],
    itinerary: [
      {
        day: 1,
        title: "Arrival & Kudle Cliff Sunset",
        detail: "Check-in, orientation walk, and bonfire dinner by the waves.",
      },
      {
        day: 2,
        title: "The Signature 5-Beach Trek",
        detail: "Belekan to Om Beach across rocky coves with boat return.",
      },
      {
        day: 3,
        title: "Yana Caves & Honnavar Backwaters",
        detail: "Karst rock formations followed by golden-hour mangrove boat ride.",
      },
      {
        day: 4,
        title: "Morning Yoga & Departure",
        detail: "Slow seaside breakfast and drop to Gokarna station.",
      },
    ],
  },
  {
    id: "exp_udaipur_04",
    slug: "mewar-lakes-leopard-hills",
    title: "Udaipur Lakes, Kumbhalgarh & Bera Leopards",
    region: "Udaipur & Jawai, Rajasthan",
    category: "Heritage",
    image: "bento.webp",
    days: 4,
    priceInr: 13200,
    nextDeparture: "14 Feb 2027",
    spotsLeft: 2,
    totalSpots: 8,
    difficulty: "Easy",
    summary:
      "Stay in restored lakeside havelis, walk the 36km wall of Kumbhalgarh, and go on open-gypsy leopard safaris across Jawai's granite hills.",
    creator: {
      name: "Kabir Verma",
      handle: "@kabironroads",
      followers: "115K",
      tripsLed: 17,
      bio: "Heritage architect and wildlife photographer hosting intimate design & safari journeys across Rajasthan.",
      whatsappNumber: "919876543213",
    },
    highlights: [
      "2 open-gypsy leopard safaris in Jawai / Bera",
      "Private sunrise heritage walk through Old Udaipur",
      "Kumbhalgarh Fort & Ranakpur marble temple circuit",
    ],
    inclusions: [
      "3 nights in heritage havelis & Jawai boutique camp",
      "Private AC Innova Crysta throughout",
      "2 private 4x4 safari drives with tracker",
      "Daily breakfast & royal Mewari thali dinner",
    ],
    exclusions: [
      "Flights/trains to Udaipur",
      "Monument camera tickets",
      "Lunches",
    ],
    itinerary: [
      {
        day: 1,
        title: "Old Udaipur Ghats & Lake Pichola",
        detail: "Gangaur Ghat walk, miniature art studio visit & sunset boat ride.",
      },
      {
        day: 2,
        title: "Kumbhalgarh Fort to Jawai Hills",
        detail: "Walk the Great Wall of India and transfer to granite boulder country.",
      },
      {
        day: 3,
        title: "Dawn & Dusk Leopard Safaris",
        detail: "Two curated 4x4 safaris and Rabari pastoralist village tea.",
      },
      {
        day: 4,
        title: "Ranakpur Jain Temple & Udaipur Drop",
        detail: "1,444 carved marble pillars en route to Udaipur airport/station.",
      },
    ],
  },
];

export function getExpeditionBySlug(slug: string): CreatorExpedition | undefined {
  return CREATOR_EXPEDITIONS.find((e) => e.slug === slug);
}

export function buildWhatsAppBookingUrl(exp: CreatorExpedition): string {
  const text = encodeURIComponent(
    `Hi ${exp.creator.name}! I found "${exp.title}" (${exp.nextDeparture}, ₹${exp.priceInr.toLocaleString(
      "en-IN"
    )}) on Romingooo and would love to reserve a spot.`
  );
  return `https://wa.me/${exp.creator.whatsappNumber}?text=${text}`;
}

export { DEFAULT_ASSET_BASE };