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
  
  export type NewExpeditionPayload = {
    title: string;
    region: string;
    category: "Himalayas" | "Coastal" | "Northeast" | "Heritage";
    departureDate: string;
    days: number;
    priceInr: number;
    totalSeats: number;
    summary: string;
  };
  