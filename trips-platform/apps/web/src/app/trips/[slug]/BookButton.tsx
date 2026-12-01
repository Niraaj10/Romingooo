"use client";

import { API_URL } from "@/lib-api";

/**
 * "Book my slot" opens the creator's WhatsApp chat (FR-WA-1..5). The click is
 * counted first; the link itself works even if the count request fails.
 */
export function BookButton({ tripId, href }: { tripId: string; href: string }) {
  function track() {
    void fetch(`${API_URL}/trips/${tripId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "WHATSAPP_CLICK" }),
      keepalive: true,
    }).catch(() => undefined);
  }

  return (
    <>
      <p>You will leave this site and chat with the creator on WhatsApp. They confirm your slot and take payment.</p>
      <a className="button" href={href} target="_blank" rel="noopener noreferrer" onClick={track}>
        Book my slot
      </a>
    </>
  );
}
