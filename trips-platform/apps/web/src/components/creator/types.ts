export type BackendTripStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "PUBLISHED"
  | "SOLD_OUT"
  | "CLOSED";

export interface HostedBatch {
  id: string;
  slug: string;
  title: string;
  region: string;
  category: "Himalayas" | "Northeast" | "Coastal" | "Heritage";
  departureDate: string;
  days: number;
  priceInr: number;
  bookedSeats: number;
  totalSeats: number;
  tripStatus: BackendTripStatus;
  status: "Live" | "Filling Fast" | "Sold Out" | "Draft" | "Under Review" | "Closed";
}
  ``
  export type TravelerLead = {
    id: string;
    travelerName: string;
    phone: string;
    batchTitle: string;
    seatsRequested: number;
    requestedAt: string;
    status: "New" | "Confirmed" | "Follow-up";
  };

  export interface TripCostInput {
    category?: string;
    label: string;
    amountInr: number;
    included: boolean;
  }
  
  export interface TripStopInput {
    name: string;
    startTime?: string;
    durationMin?: number;
    notes?: string;
  }
  
  export interface TripDayInput {
    dayNumber: number;
    title: string;
    notes?: string;
    stops: TripStopInput[];
  }
  
  export interface NewExpeditionPayload {
    // Core `Trip` table
    title: string;
    region: string; // -> destination
    category: "Himalayas" | "Northeast" | "Coastal" | "Heritage";
    departureDate: string; // -> startDate (ISO YYYY-MM-DD)
    endDate?: string; // -> endDate (optional, computed from days if omitted)
    days: number;
    priceInr: number; // -> pricePerSlotInr
    totalSeats: number; // -> totalSlots
    summary: string;
    description?: string;
    terms?: string;
    difficulty?: "Easy" | "Moderate" | "Challenging";
    // `TripMedia` table
    mediaUrls?: string[];
    // `TripCost` table (inclusions & exclusions)
    costs?: TripCostInput[];
    // `Itinerary` -> `ItineraryDay` -> `Stop` tables
    itinerary?: TripDayInput[];
    fitnessLevel?: string;
    bookingDeadline?: string;
    inclusions?: string[];
    exclusions?: string[];
    safetyNotes?: string;
    termsText?: string;
  
  }
  
  