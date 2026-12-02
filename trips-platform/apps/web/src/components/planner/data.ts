import type { GeneratedTripPlan, PlannerRequest, TripVibe } from "./types";

export const DESTINATION_PRESETS = [
  { label: "Spiti Valley, HP", days: 7, vibe: "Mountains & Treks" as TripVibe },
  { label: "Cherrapunji & Meghalaya", days: 5, vibe: "Adventure & Roadtrip" as TripVibe },
  { label: "Udaipur & Kumbhalgarh", days: 4, vibe: "Culture & Heritage" as TripVibe },
  { label: "Gokarna & Honnavar", days: 4, vibe: "Beaches & Slow" as TripVibe },
];

export const VIBE_OPTIONS: TripVibe[] = [
  "Mountains & Treks",
  "Culture & Heritage",
  "Beaches & Slow",
  "Food & Cafes",
  "Adventure & Roadtrip",
];

export const SAMPLE_GENERATED_PLAN: GeneratedTripPlan = {
  id: "plan_spiti_01",
  destination: "Spiti Valley",
  region: "Himachal Pradesh",
  daysCount: 5,
  travelers: 2,
  vibe: "Mountains & Treks",
  summary:
    "Acclimatized Shimla-to-Kaza loop balancing high-altitude monasteries, fossil villages, and stargazing homestays without rushed driving days.",
  tiers: {
    budget: {
      key: "budget",
      label: "Budget",
      tagline: "Backpacker hostels, HRTC/shared cabs & local dhabas",
      stayStyle: "Zostel / Family Homestays",
      transitStyle: "Shared Sumo & Local Bus",
      totalPerPersonInr: 13400,
    },
    balanced: {
      key: "balanced",
      label: "Balanced",
      tagline: "Boutique mud-houses, private SUV & curated local meals",
      stayStyle: "Heritage Mud Stays",
      transitStyle: "Private Innova / Bolero",
      totalPerPersonInr: 19800,
      recommended: true,
    },
    comfort: {
      key: "comfort",
      label: "Comfort",
      tagline: "Heated boutique hotels, dedicated 4x4 & private guides",
      stayStyle: "Boutique Heated Retreats",
      transitStyle: "Dedicated 4x4 Expedition SUV",
      totalPerPersonInr: 31500,
    },
  },
  days: [
    {
      day: 1,
      headline: "Kalpa Apple Orchards & Kinnaur Kailash Sunset",
      variants: {
        budget: {
          stayName: "Kinnaur Villa Homestay, Kalpa",
          transitNote: "Overnight HRTC / Shared Tempo to Reckong Peo",
          dayCostInr: 2300,
          stops: [
            {
              time: "09:30 AM",
              title: "Roghi Suicide Point & Orchard Walk",
              area: "Kalpa",
              detail: "Easy acclimatization walk along cliffside apple orchards.",
              costInr: 200,
              tag: "Activity",
            },
            {
              time: "01:30 PM",
              title: "Siddu & Rajma Chawal at Peo Market",
              area: "Reckong Peo",
              detail: "Traditional Kinnauri steamed bread with walnut chutney.",
              costInr: 350,
              tag: "Food",
            },
            {
              time: "06:00 PM",
              title: "Check-in & Kinnaur Kailash Sunset",
              area: "Kalpa Village",
              detail: "Shared balcony view of the 6,050m massif.",
              costInr: 1750,
              tag: "Stay",
            },
          ],
        },
        balanced: {
          stayName: "The Monk's Retreat, Kalpa",
          transitNote: "Private SUV pickup from Shimla / Chandigarh",
          dayCostInr: 3700,
          stops: [
            {
              time: "10:00 AM",
              title: "Hu-Bu-Lan-Kar Monastery & Roghi Ridge",
              area: "Kalpa",
              detail: "Guided walk through 10th-century wooden monastery.",
              costInr: 450,
              tag: "Activity",
            },
            {
              time: "01:30 PM",
              title: "Kinnauri Thali at Little Chef Cafe",
              area: "Kalpa",
              detail: "Local buckwheat pancakes, apricot oil & thukpa.",
              costInr: 650,
              tag: "Food",
            },
            {
              time: "05:30 PM",
              title: "Mountain-View Wooden Chalet",
              area: "Kalpa Upper Ridge",
              detail: "Private room with heated blankets & terrace.",
              costInr: 2600,
              tag: "Stay",
            },
          ],
        },
        comfort: {
          stayName: "Echor Kalpa Boutique Stay",
          transitNote: "Dedicated 4x4 SUV with experienced mountain driver",
          dayCostInr: 6100,
          stops: [
            {
              time: "10:30 AM",
              title: "Private Kinnaur Heritage & Orchard Tour",
              area: "Kalpa & Chini",
              detail: "Curated walk with local naturalist and tea tasting.",
              costInr: 1200,
              tag: "Activity",
            },
            {
              time: "02:00 PM",
              title: "Farm-to-Table Himalayan Lunch",
              area: "Kalpa",
              detail: "Three-course local lunch overlooking the valley.",
              costInr: 1100,
              tag: "Food",
            },
            {
              time: "05:00 PM",
              title: "Panoramic Suite with Bukhari Heater",
              area: "Kalpa",
              detail: "Floor-to-ceiling Kinnaur Kailash glass suite.",
              costInr: 3800,
              tag: "Stay",
            },
          ],
        },
      },
    },
    {
      day: 2,
      headline: "Nako Lake, Gue Mummy & Tabo Mud Monastery",
      variants: {
        budget: {
          stayName: "Tabo Monastery Guest House",
          transitNote: "Shared Sumo via Khab Sangam",
          dayCostInr: 2500,
          stops: [
            {
              time: "09:00 AM",
              title: "Khab Confluence & Nako Lake Walk",
              area: "Nako",
              detail: "Where the Spiti and Sutlej rivers meet.",
              costInr: 300,
              tag: "Activity",
            },
            {
              time: "03:30 PM",
              title: "1,000-Year-Old Tabo Caves & Murals",
              area: "Tabo",
              detail: "UNESCO-listed mud-brick frescoes.",
              costInr: 400,
              tag: "Activity",
            },
            {
              time: "07:00 PM",
              title: "Monastery Guest Room Stay",
              area: "Tabo",
              detail: "Simple, peaceful rooms beside the old complex.",
              costInr: 1800,
              tag: "Stay",
            },
          ],
        },
        balanced: {
          stayName: "Trojan Mud House, Tabo",
          transitNote: "Private SUV with photo stops at Gue Village",
          dayCostInr: 3900,
          stops: [
            {
              time: "09:30 AM",
              title: "Nako Village & Gue Monastery Detour",
              area: "Nako – Gue",
              detail: "Scenic detour to the 500-year-old natural mummy.",
              costInr: 700,
              tag: "Transit",
            },
            {
              time: "04:00 PM",
              title: "Sunset Meditation & Tabo Chos-Khor",
              area: "Tabo",
              detail: "Evening monk chants inside the assembly hall.",
              costInr: 500,
              tag: "Activity",
            },
            {
              time: "07:30 PM",
              title: "Rammed-Earth Boutique Room",
              area: "Tabo",
              detail: "Traditional Spitian architecture with solar heating.",
              costInr: 2700,
              tag: "Stay",
            },
          ],
        },
        comfort: {
          stayName: "Maitreya Mud Resort, Tabo",
          transitNote: "Dedicated 4x4 with oxygen cylinder & first-aid kit",
          dayCostInr: 6400,
          stops: [
            {
              time: "09:30 AM",
              title: "Private Nako & Gue Cultural Expedition",
              area: "Nako – Gue",
              detail: "Flexible halts with packed gourmet picnic.",
              costInr: 1400,
              tag: "Transit",
            },
            {
              time: "04:00 PM",
              title: "Curator-Led Tabo Art & History Walk",
              area: "Tabo",
              detail: "Detailed walkthrough of Indo-Tibetan murals.",
              costInr: 1000,
              tag: "Activity",
            },
            {
              time: "07:00 PM",
              title: "Luxury Mud Cottage with Heated Beds",
              area: "Tabo",
              detail: "Includes dinner & seabuckthorn welcome drink.",
              costInr: 4000,
              tag: "Stay",
            },
          ],
        },
      },
    },
    {
      day: 3,
      headline: "Dhankar Cliff Monastery & Kaza Cafe Hop",
      variants: {
        budget: {
          stayName: "Zostel Spiti, Kaza",
          transitNote: "Shared taxi to Dhankar & Kaza",
          dayCostInr: 2600,
          stops: [
            {
              time: "10:00 AM",
              title: "Dhankar Gompa & Cliff Viewpoint",
              area: "Dhankar",
              detail: "Former capital of Spiti perched 1,000ft above the river.",
              costInr: 450,
              tag: "Activity",
            },
            {
              time: "02:30 PM",
              title: "Seabuckthorn Tea & Momos at Sol Cafe",
              area: "Kaza Market",
              detail: "Community-run cafe in central Kaza.",
              costInr: 450,
              tag: "Food",
            },
            {
              time: "06:30 PM",
              title: "Dorm / Private Pod at Zostel Kaza",
              area: "Kaza",
              detail: "Meet fellow backpackers & plan day trips.",
              costInr: 1700,
              tag: "Stay",
            },
          ],
        },
        balanced: {
          stayName: "Spiti Heritage Home, Kaza",
          transitNote: "Private SUV via Pin River confluence",
          dayCostInr: 4100,
          stops: [
            {
              time: "09:30 AM",
              title: "Dhankar Monastery & Dhankar Lake Hike",
              area: "Dhankar",
              detail: "2-hour ridge trail to turquoise glacial lake.",
              costInr: 600,
              tag: "Activity",
            },
            {
              time: "02:30 PM",
              title: "Artisanal Lunch at The Himalayan Cafe",
              area: "Kaza",
              detail: "Wood-fired yak cheese pizza & sea-buckthorn cheesecake.",
              costInr: 700,
              tag: "Food",
            },
            {
              time: "06:30 PM",
              title: "Traditional Spitian Stone Room",
              area: "Old Kaza",
              detail: "Warm timber interiors with attached bath.",
              costInr: 2800,
              tag: "Stay",
            },
          ],
        },
        comfort: {
          stayName: "Spiti Village Resort, Kaza",
          transitNote: "Dedicated 4x4 SUV at disposal all day",
          dayCostInr: 6500,
          stops: [
            {
              time: "09:30 AM",
              title: "Guided Dhankar Lake & Monastery Trail",
              area: "Dhankar",
              detail: "Private trek guide + hot thermos picnic at the lake.",
              costInr: 1400,
              tag: "Activity",
            },
            {
              time: "02:30 PM",
              title: "Chef's Tasting Table in Kaza",
              area: "Kaza",
              detail: "Locally foraged Himalayan greens & trout.",
              costInr: 1100,
              tag: "Food",
            },
            {
              time: "06:00 PM",
              title: "Heated Luxury Tent / Stone Villa",
              area: "Kaza",
              detail: "Private deck facing the Spiti river bed.",
              costInr: 4000,
              tag: "Stay",
            },
          ],
        },
      },
    },
    {
      day: 4,
      headline: "Key Monastery, Chicham Bridge & Langza Fossil Hunt",
      variants: {
        budget: {
          stayName: "Tashi Homestay, Langza",
          transitNote: "Shared cab circuit: Key – Kibber – Chicham – Langza",
          dayCostInr: 3100,
          stops: [
            {
              time: "08:30 AM",
              title: "Key Monastery & Chicham Suspension Bridge",
              area: "Kibber – Chicham",
              detail: "Asia's highest suspension bridge at 13,596 ft.",
              costInr: 900,
              tag: "Activity",
            },
            {
              time: "03:00 PM",
              title: "Hikkim Post Office & Komic Village",
              area: "Hikkim – Komic",
              detail: "Mail a postcard from the world's highest post office.",
              costInr: 500,
              tag: "Activity",
            },
            {
              time: "07:00 PM",
              title: "Traditional Mud Homestay Dinner & Stay",
              area: "Langza (14,500 ft)",
              detail: "Home-cooked dinner beside the kitchen stove.",
              costInr: 1700,
              tag: "Stay",
            },
          ],
        },
        balanced: {
          stayName: "Chau-Chau Kang Nilda Homestay, Langza",
          transitNote: "Private high-clearance SUV circuit",
          dayCostInr: 4300,
          stops: [
            {
              time: "08:30 AM",
              title: "Key Gompa Butter Tea & Chicham Bridge",
              area: "Key – Chicham",
              detail: "Morning prayers with monks & panoramic ridge stop.",
              costInr: 800,
              tag: "Activity",
            },
            {
              time: "03:00 PM",
              title: "Hikkim, Komic & Langza Buddha Sunset",
              area: "Langza",
              detail: "Golden hour below Chau-Chau Kang Nilda peak.",
              costInr: 700,
              tag: "Activity",
            },
            {
              time: "07:30 PM",
              title: "Stargazing Homestay with Private Room",
              area: "Langza",
              detail: "Bortle Class 1 Milky Way views right outside.",
              costInr: 2800,
              tag: "Stay",
            },
          ],
        },
        comfort: {
          stayName: "Nomad's Cottage High-Altitude Camp, Langza",
          transitNote: "Dedicated 4x4 with astro-photography tripod kit",
          dayCostInr: 6600,
          stops: [
            {
              time: "08:30 AM",
              title: "Private Key Monastery & Snow Leopard Zone Drive",
              area: "Kibber Wildlife Sanctuary",
              detail: "Spot ibex and blue sheep with spotting scopes.",
              costInr: 1600,
              tag: "Activity",
            },
            {
              time: "03:30 PM",
              title: "Komic Lunch & Hikkim Collector Postcards",
              area: "Komic – Hikkim",
              detail: "Curated village lunch at 15,050 ft.",
              costInr: 1000,
              tag: "Food",
            },
            {
              time: "07:30 PM",
              title: "Insulated Glass-Roof Stargazing Cabin",
              area: "Langza",
              detail: "Guided Milky Way astrophotography session included.",
              costInr: 4000,
              tag: "Stay",
            },
          ],
        },
      },
    },
    {
      day: 5,
      headline: "Kunzum Pass, Chandratal Lake & Manali Descent",
      variants: {
        budget: {
          stayName: "Manali Backpacker Hostel",
          transitNote: "Shared Tempo Traveller via Kunzum La & Atal Tunnel",
          dayCostInr: 2900,
          stops: [
            {
              time: "07:30 AM",
              title: "Kunzum Pass (15,060 ft) & Chandratal Walk",
              area: "Batal – Chandratal",
              detail: "Walk around the crescent glacial Moon Lake.",
              costInr: 900,
              tag: "Activity",
            },
            {
              time: "01:30 PM",
              title: "Chacha-Chachi Dhaba Rajma Chawal",
              area: "Batal",
              detail: "Legendary high-altitude pitstop.",
              costInr: 300,
              tag: "Food",
            },
            {
              time: "07:00 PM",
              title: "Arrival in Old Manali via Atal Tunnel",
              area: "Old Manali",
              detail: "Evening unwind by the Manalsu river.",
              costInr: 1700,
              tag: "Stay",
            },
          ],
        },
        balanced: {
          stayName: "Apple Country Cottage, Old Manali",
          transitNote: "Private SUV through Batal & Atal Tunnel",
          dayCostInr: 3800,
          stops: [
            {
              time: "07:30 AM",
              title: "Sunrise Drive to Chandratal Moon Lake",
              area: "Chandratal",
              detail: "Mirror reflections before afternoon winds pick up.",
              costInr: 900,
              tag: "Activity",
            },
            {
              time: "02:30 PM",
              title: "Sissu Waterfall & Atal Tunnel Crossing",
              area: "Lahaul Valley",
              detail: "Scenic stop overlooking Chandra river.",
              costInr: 500,
              tag: "Transit",
            },
            {
              time: "06:30 PM",
              title: "Cedar Wood Cottage in Old Manali",
              area: "Old Manali",
              detail: "Hot shower & celebratory dinner in Manu Temple road.",
              costInr: 2400,
              tag: "Stay",
            },
          ],
        },
        comfort: {
          stayName: "Span Resort & Spa / Boutique Villa, Manali",
          transitNote: "Dedicated 4x4 SUV + airport drop option",
          dayCostInr: 5900,
          stops: [
            {
              time: "07:30 AM",
              title: "Private Chandratal Lake Circuit & Breakfast",
              area: "Chandratal",
              detail: "Early-access morning circuit with hot breakfast.",
              costInr: 1400,
              tag: "Activity",
            },
            {
              time: "02:30 PM",
              title: "Lahaul Valley Riverside Lunch",
              area: "Sissu",
              detail: "Relaxed break before crossing Atal Tunnel.",
              costInr: 900,
              tag: "Food",
            },
            {
              time: "06:00 PM",
              title: "Riverfront Luxury Suite & Spa Access",
              area: "Manali",
              detail: "Includes evening massage & farewell dinner.",
              costInr: 3600,
              tag: "Stay",
            },
          ],
        },
      },
    },
  ],
};

/**
 * Generates an instant tailored plan for any destination input
 * (used as an instant preview or fallback when connecting your FastAPI AI endpoint).
 */
export function buildInstantPreviewPlan(req: PlannerRequest): GeneratedTripPlan {
  const cleanDest = req.destination.trim() || "Spiti Valley";
  if (cleanDest.toLowerCase().includes("spiti") && req.days === 5) {
    return {
      ...SAMPLE_GENERATED_PLAN,
      travelers: req.travelers,
      vibe: req.vibe,
    };
  }

  const daysCount = Math.min(Math.max(req.days || 4, 2), 10);
  const days = Array.from({ length: daysCount }, (_, idx) => {
    const d = idx + 1;
    const isFirst = d === 1;
    const isLast = d === daysCount;

    const headline = isFirst
      ? `Arrival in ${cleanDest} & Sunset Orientation`
      : isLast
      ? `Morning Local Markets & Departure from ${cleanDest}`
      : `${cleanDest} ${req.vibe} Trail — Sector ${d}`;

    return {
      day: d,
      headline,
      variants: {
        budget: {
          stayName: `${cleanDest} Backpacker Hostel`,
          transitNote: "Shared local cab & scooter rental",
          dayCostInr: 2400,
          stops: [
            {
              time: "09:30 AM",
              title: isFirst
                ? `${cleanDest} Old Quarter Heritage Walk`
                : `Sunrise Viewpoint & Local Trail`,
              area: cleanDest,
              detail: `Curated ${req.vibe.toLowerCase()} route with zero entry fees.`,
              costInr: 350,
              tag: "Activity" as const,
            },
            {
              time: "01:30 PM",
              title: `Regional Thali at Local Eatery`,
              area: `${cleanDest} Central`,
              detail: "Authentic home-style regional specialties.",
              costInr: 400,
              tag: "Food" as const,
            },
            {
              time: "06:30 PM",
              title: `Community Hostel Check-in`,
              area: cleanDest,
              detail: "Clean private pod or shared dorm with rooftop lounge.",
              costInr: 1650,
              tag: "Stay" as const,
            },
          ],
        },
        balanced: {
          stayName: `The ${cleanDest} Courtyard Stay`,
          transitNote: "Private AC Sedan / SUV for full-day circuit",
          dayCostInr: 3900,
          stops: [
            {
              time: "09:30 AM",
              title: isFirst
                ? `Guided ${cleanDest} Discovery Circuit`
                : `Signature ${req.vibe} Experience`,
              area: cleanDest,
              detail: "Timed to beat peak crowds with scenic photo stops.",
              costInr: 750,
              tag: "Activity" as const,
            },
            {
              time: "01:30 PM",
              title: `Artisanal Courtyard Cafe Lunch`,
              area: cleanDest,
              detail: "Locally sourced ingredients & regional tasting platter.",
              costInr: 650,
              tag: "Food" as const,
            },
            {
              time: "06:00 PM",
              title: `Boutique Heritage Room`,
              area: cleanDest,
              detail: "Private room with breakfast included.",
              costInr: 2500,
              tag: "Stay" as const,
            },
          ],
        },
        comfort: {
          stayName: `${cleanDest} Sanctuary Resort & Spa`,
          transitNote: "Dedicated chauffeur-driven SUV at disposal",
          dayCostInr: 6400,
          stops: [
            {
              time: "10:00 AM",
              title: `Private Curator-Led ${cleanDest} Expedition`,
              area: cleanDest,
              detail: "Skip-the-line access with private local specialist.",
              costInr: 1400,
              tag: "Activity" as const,
            },
            {
              time: "02:00 PM",
              title: `Chef's Signature Tasting Menu`,
              area: cleanDest,
              detail: "Three-course regional culinary experience.",
              costInr: 1100,
              tag: "Food" as const,
            },
            {
              time: "05:30 PM",
              title: `Panoramic Suite with Private Deck`,
              area: cleanDest,
              detail: "Includes evening sundowner & spa access.",
              costInr: 3900,
              tag: "Stay" as const,
            },
          ],
        },
      },
    };
  });

  const sumTier = (key: "budget" | "balanced" | "comfort") =>
    days.reduce((acc, day) => acc + day.variants[key].dayCostInr, 0);

  return {
    id: `plan_${cleanDest.toLowerCase().replace(/\s+/g, "_")}_${Date.now()}`,
    destination: cleanDest,
    region: "India",
    daysCount,
    travelers: req.travelers,
    vibe: req.vibe,
    summary: `Custom ${daysCount}-day ${req.vibe.toLowerCase()} itinerary across ${cleanDest} for ${req.travelers} ${
      req.travelers === 1 ? "traveler" : "travelers"
    }, structured across three transparent budget tiers.`,
    tiers: {
      budget: {
        key: "budget",
        label: "Budget",
        tagline: "Hostels, shared transfers & local eateries",
        stayStyle: "Hostels & Homestays",
        transitStyle: "Shared Cabs / Local",
        totalPerPersonInr: sumTier("budget"),
      },
      balanced: {
        key: "balanced",
        label: "Balanced",
        tagline: "Boutique stays, private cab & curated dining",
        stayStyle: "Boutique Stays",
        transitStyle: "Private AC Cab",
        totalPerPersonInr: sumTier("balanced"),
        recommended: true,
      },
      comfort: {
        key: "comfort",
        label: "Comfort",
        tagline: "Luxury retreats, dedicated SUV & private guides",
        stayStyle: "Luxury Retreats",
        transitStyle: "Dedicated SUV",
        totalPerPersonInr: sumTier("comfort"),
      },
    },
    days,
  };
}