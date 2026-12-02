import type {
    UserBookedTrip,
    UserProfile,
    UserSavedItinerary,
  } from "./types";
  
  export const MOCK_USER_PROFILE: UserProfile = {
    id: "usr_romingooo_01",
    fullName: "Aarav Sharma",
    email: "aarav.sharma@romingooo.in",
    phone: "+91 98765 43210",
    city: "Pune, Maharashtra",
    bio: "Chasing high-altitude Himalayan passes, coastal cliff trails, and slow mornings in heritage towns.",
    role: "creator",
    joinedAt: "October 2026",
    handle: "@mountainwithaarav",
    instagramUrl: "https://instagram.com/mountainwithaarav",
    youtubeUrl: "https://youtube.com/@mountainwithaarav",
    verifiedCreator: true,
    stats: {
      savedItineraries: 6,
      bookedTrips: 3,
      hostedExpeditions: 4,
      destinationsVisited: 14,
    },
  };
  
  export const MOCK_SAVED_ITINERARIES: UserSavedItinerary[] = [
    {
      id: "itin_01",
      title: "Winter Spiti & Kibber Monastery Loop",
      destination: "Spiti Valley, HP",
      days: 7,
      tier: "Balanced",
      estimatedCost: "₹18,200",
      updatedAt: "2 days ago",
      slug: "winter-spiti-kibber-loop",
    },
    {
      id: "itin_02",
      title: "Monsoon Caves & Nongriat Root Bridges",
      destination: "Cherrapunji, Meghalaya",
      days: 5,
      tier: "Budget",
      estimatedCost: "₹12,900",
      updatedAt: "1 week ago",
      slug: "nongriat-root-bridges",
    },
    {
      id: "itin_03",
      title: "Aravalli Lakes & Old City Culinary Trail",
      destination: "Udaipur, Rajasthan",
      days: 3,
      tier: "Comfort",
      estimatedCost: "₹11,400",
      updatedAt: "2 weeks ago",
      slug: "udaipur-culinary-trail",
    },
  ];
  
  export const MOCK_BOOKED_TRIPS: UserBookedTrip[] = [
    {
      id: "bk_01",
      title: "Hampta Pass & Chandratal Crossover",
      creatorName: "Kabir Verma",
      startDate: "14 Jun 2027",
      days: "5 days",
      price: "₹14,200",
      status: "Confirmed",
      slug: "hampta-pass-chandratal-trek",
    },
    {
      id: "bk_02",
      title: "Gokarna 5-Beach Trail & Dandeli Rafting",
      creatorName: "Meera Nair",
      startDate: "18 Jan 2027",
      days: "4 days",
      price: "₹9,800",
      status: "Pending WhatsApp",
      slug: "gokarna-beach-trail-dandeli",
    },
  ];