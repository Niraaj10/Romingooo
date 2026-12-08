export type ExpeditionCategory =
  | "All"
  | "Himalayas"
  | "Coastal"
  | "Northeast"
  | "Heritage";

export type CreatorExpedition = {
  id: string;
  slug: string;
  title: string;
  region: string;
  category: Exclude<ExpeditionCategory, "All">;
  image: string;
  days: number;
  priceInr: number;
  nextDeparture: string;
  spotsLeft: number;
  totalSpots: number;
  difficulty: "Easy" | "Moderate" | "Challenging";
  summary: string;
  creator: {
    name: string;
    handle: string;
    followers: string;
    tripsLed: number;
    bio: string;
    whatsappNumber: string;
  };
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: {
    day: number;
    title: string;
    detail: string;
  }[];
};