import type { BarItem, FeaturedTrip, NavLinkItem, StatItem } from "./types";

export const DEFAULT_ASSET_BASE =
  "https://kedhar-components.pages.dev/himal-journeys-template/";

export const SUPPORT_EMAIL = "hello@romingooo.in";

export const FEATURED_TRIPS: FeaturedTrip[] = [
  {
    id: "spiti-winter",
    slug: "spiti-valley-winter-expedition",
    imageKey: "everest",
    name: "Spiti Winter",
    price: "₹18,500",
    days: "7 days",
    start: "Shimla",
    blurb:
      "Frozen rivers, high-altitude monasteries and snow-bound Himalayan villages across Kaza and Kibber.",
    season: "Jan – Mar",
    peak: "4,590 m",
    group: "2 – 12",
    plan: [
      "Shimla to Sangla Valley along the Baspa river",
      "Cross Ka Loops into Kaza via Nako & Tabo Monastery",
      "Key Monastery, Kibber village & Chicham Bridge",
      "Langza Buddha statue, Hikkim post office & return",
    ],
  },
  {
    id: "meghalaya-roots",
    slug: "meghalaya-caves-waterfalls-root-bridges",
    imageKey: "annapurna",
    name: "Meghalaya Trail",
    price: "₹16,500",
    days: "6 days",
    start: "Guwahati",
    blurb:
      "Living double-decker root bridges, limestone caves, crystal Dawki waters and misty Khasi canyons.",
    season: "Oct – Apr",
    peak: "1,965 m",
    group: "2 – 14",
    plan: [
      "Guwahati to Shillong & Laitlum Canyon sunset",
      "Trek 3,500 stone steps to Nongriat Root Bridge",
      "Rainbow Falls hike & Krem Mawmluh cave exploration",
      "Dawki crystal river boating & Mawlynnong village",
    ],
  },
  {
    id: "udaipur-lakes",
    slug: "udaipur-royal-lakes-heritage",
    imageKey: "pokhara",
    name: "Udaipur Retreat",
    price: "₹9,500",
    days: "3 days",
    start: "Udaipur",
    blurb:
      "Slow down beside shimmering lakes, sandstone palaces, rooftop cafes and golden Aravalli sunsets.",
    season: "All year",
    peak: "1,100 m",
    group: "1 – 8",
    plan: [
      "City Palace complex & sunset boat ride on Lake Pichola",
      "Saheliyon-ki-Bari, Fateh Sagar & Monsoon Palace views",
      "Bagore Ki Haveli folk show & Old City street food walk",
      "Karni Mata ropeway sunrise & Bada Bazaar crafts",
    ],
  },
  {
    id: "gokarna-dandeli",
    slug: "gokarna-beach-trail-dandeli",
    imageKey: "kathmandu",
    name: "Gokarna Coast",
    price: "₹9,800",
    days: "4 days",
    start: "Gokarna",
    blurb:
      "Cliffside 5-beach coastal trails, ancient Yana caves, forest waterfalls and Kali River white-water rafting.",
    season: "Oct – Mar",
    peak: "620 m",
    group: "2 – 18",
    plan: [
      "Kudle, Om, Half Moon & Paradise beach cliff trek",
      "Sunset bonfire & acoustic session by the Arabian Sea",
      "Yana limestone monoliths & Vibhooti jungle falls",
      "Kali River white-water rafting & kayaking in Dandeli",
    ],
  },
  {
    id: "hampta-chandratal",
    slug: "hampta-pass-chandratal-trek",
    imageKey: "himalaya",
    name: "Hampta Crossover",
    price: "₹14,200",
    days: "5 days",
    start: "Manali",
    blurb:
      "Dramatic crossover from lush Kullu pine valleys into the stark, moonlit desert of Chandratal Lake.",
    season: "Jun – Oct",
    peak: "4,270 m",
    group: "4 – 12",
    plan: [
      "Manali drive to Jobra & pine forest trek to Chika",
      "River crossings up to Balu Ka Ghera campsite",
      "Summit Hampta Pass & descend to Shea Goru",
      "Drive to Chandratal Lake & stargazing camp",
    ],
  },
];

// export const LINKS: NavLinkItem[] = [
//   { id: "home", label: "Home" },
//   { id: "about", label: "Platform" },
//   { id: "tours", label: "Trips", badge: "Live" },
//   { id: "experiences", label: "AI Planner" },
//   { id: "contact", label: "Creators" },
// ];
export const LINKS = [
  { id: "home", label: "Home" },
  { id: "trips", label: "Trips" },
  { id: "planner", label: "AI Planner", badge: "LIVE" },
  { id: "creators", label: "Creators" },
  // { id: "guides", label: "Guides" },
  { id: "about", label: "Platform" },
];


export const PHRASES: string[] = [
  "Without Limits.",
  "Planned by AI.",
  "Led by Creators.",
  "On Your Terms.",
];

export const STATS: StatItem[] = [
  { value: "3 Plans", label: "Generated Per AI Request" },
  { value: "100+", label: "Verified Indian Destinations" },
  { value: "0% Fee", label: "Direct Creator WhatsApp Booking" },
  { value: "4 Seasons", label: "Curated Expeditions" },
];

export const BARS: BarItem[] = [
  { label: "Creator Trips", value: 45, dots: 13 },
  { label: "AI Itineraries", value: 35, dots: 10 },
  { label: "Custom Guides", value: 20, dots: 6 },
];

export const ABOUT =
  "Romingooo is more than a booking board — it's your travel operating system. From verified creator-led Himalayan expeditions to instant AI-crafted itineraries, every journey adapts to your pace, budget and curiosity.";