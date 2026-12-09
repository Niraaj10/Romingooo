export type HostedBatch = {
    id: string;
    slug: string;
    title: string;
    region: string;
    category: "Himalayas" | "Coastal" | "Northeast" | "Heritage";
    departureDate: string;
    days: number;
    priceInr: number;
    bookedSeats: number;
    totalSeats: number;
    status: "Live" | "Filling Fast" | "Sold Out";
  };
  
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
  