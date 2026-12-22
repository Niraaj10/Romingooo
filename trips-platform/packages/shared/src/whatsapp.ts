export interface WhatsAppLinkInput {
  /** Creator's WhatsApp number, digits with country code (spaces and + are stripped). */
  number: string;
  tripTitle: string;
  dates: string;
  slots?: number;
  tripUrl: string;
}

/** Builds the click-to-chat link with a ready message (FR-WA-1..3). */
export function buildWhatsAppLink(input: WhatsAppLinkInput): string {
  const digits = input.number.replace(/\D/g, "");
  const message =
    `Hi, I'd like to confirm my booking slot for ${input.tripTitle}, ${input.dates}. ` +
    `Slots needed: ${input.slots ?? 1}. ${input.tripUrl}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
