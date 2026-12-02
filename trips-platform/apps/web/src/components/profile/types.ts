export type UserRole = "traveler" | "creator";

export type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  city?: string;
  bio?: string;
  avatarUrl?: string;
  role: UserRole;
  joinedAt: string;
  /** Creator-specific fields */
  handle?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  verifiedCreator?: boolean;
  /** Quick metrics */
  stats: {
    savedItineraries: number;
    bookedTrips: number;
    hostedExpeditions?: number;
    destinationsVisited: number;
  };
};

export type UserSavedItinerary = {
  id: string;
  title: string;
  destination: string;
  days: number;
  tier: "Budget" | "Balanced" | "Comfort";
  estimatedCost: string;
  updatedAt: string;
  slug: string;
};

export type UserBookedTrip = {
  id: string;
  title: string;
  creatorName: string;
  startDate: string;
  days: string;
  price: string;
  status: "Confirmed" | "Pending WhatsApp" | "Completed";
  slug: string;
};