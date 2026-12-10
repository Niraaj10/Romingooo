import { SAMPLE_GENERATED_PLAN } from "../planner/data";
import type { SharedGuideRecord } from "./types";

export const SHARED_GUIDES: Record<string, SharedGuideRecord> = {
  "winter-spiti-kibber-loop": {
    slug: "winter-spiti-kibber-loop",
    title: "Winter Spiti & Kibber Monastery Loop",
    authorName: "Aarav Sharma",
    authorHandle: "@mountainwithaarav",
    createdAt: "2 days ago",
    viewsCount: 348,
    selectedTierLabel: "Balanced",
    totalPerPersonInr: 19800,
    dayTierMap: {
      1: "balanced",
      2: "balanced",
      3: "balanced",
      4: "balanced",
      5: "balanced",
    },
    plan: SAMPLE_GENERATED_PLAN,
    packingTips: [
      "Layer with merino thermals, fleece mid-layer, and a windproof down jacket rated to -10°C.",
      "Carry Diamox (after consulting a doctor) and stay hydrated during the Kalpa-to-Kaza climb.",
      "Keep offline maps downloaded and carry cash—ATMs in Kaza can freeze in winter.",
    ],
  },
  "nongriat-root-bridges": {
    slug: "nongriat-root-bridges",
    title: "Monsoon Caves & Nongriat Root Bridges",
    authorName: "Aarav Sharma",
    authorHandle: "@mountainwithaarav",
    createdAt: "1 week ago",
    viewsCount: 214,
    selectedTierLabel: "Budget",
    totalPerPersonInr: 12900,
    dayTierMap: {
      1: "budget",
      2: "budget",
      3: "budget",
      4: "budget",
      5: "budget",
    },
    plan: {
      ...SAMPLE_GENERATED_PLAN,
      id: "plan_meghalaya_shared",
      destination: "Cherrapunji & Nongriat",
      region: "Meghalaya",
      daysCount: 5,
      vibe: "Adventure & Roadtrip",
      summary:
        "A high-value 5-day Khasi Hills loop covering Double-Decker Root Bridges, Wei Sawdong waterfalls, and crystal-clear river kayaking in Shnongpdeng.",
    },
    packingTips: [
      "Pack quick-dry trekking pants and high-grip trail shoes for wet stone steps to Nongriat.",
      "Carry a 20L dry bag for electronics during river kayaking and waterfall hikes.",
      "Start the Nongriat descent before 7:30 AM to beat day-trip crowds.",
    ],
  },
  "udaipur-culinary-trail": {
    slug: "udaipur-culinary-trail",
    title: "Aravalli Lakes & Old City Culinary Trail",
    authorName: "Aarav Sharma",
    authorHandle: "@mountainwithaarav",
    createdAt: "2 weeks ago",
    viewsCount: 189,
    selectedTierLabel: "Comfort",
    totalPerPersonInr: 11400,
    dayTierMap: {
      1: "comfort",
      2: "comfort",
      3: "comfort",
      4: "comfort",
      5: "comfort",
    },
    plan: {
      ...SAMPLE_GENERATED_PLAN,
      id: "plan_udaipur_shared",
      destination: "Udaipur",
      region: "Rajasthan",
      daysCount: 3,
      vibe: "Culture & Heritage",
      summary:
        "Lakeside haveli stays, sunrise walks along Gangaur Ghat, miniature painting ateliers, and sunset views from Sajjangarh Monsoon Palace.",
    },
    packingTips: [
      "Book lakeside rooftop dinners in Hanuman Ghat 24 hours ahead for sunset tables.",
      "Explore Old City lanes on foot or auto-rickshaw—narrow alleys restrict large SUVs.",
      "Visit City Palace right at opening (9:30 AM) for soft courtyard light.",
    ],
  },
};

export function getSharedGuideBySlug(slug: string): SharedGuideRecord {
  return (
    SHARED_GUIDES[slug] || {
      ...SHARED_GUIDES["winter-spiti-kibber-loop"],
      slug,
    }
  );
}
