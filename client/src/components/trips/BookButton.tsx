'use client';

import { useState } from 'react';
import { buildWhatsAppBookingUrl } from '@trips/shared';
import { API_URL } from '@/lib/api';

interface BookButtonProps {
  tripId: string;
  tripTitle: string;
  dates: string;
  tripUrl: string;
  whatsappNumber: string;
  slotsLeft: number;
}

export function BookButton({
  tripId,
  tripTitle,
  dates,
  tripUrl,
  whatsappNumber,
  slotsLeft,
}: BookButtonProps) {
  const [showNotice, setShowNotice] = useState(false);

  if (slotsLeft <= 0) {
    return (
      <span className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-slate/15 px-6 py-3 text-sm font-semibold text-slate">
        Sold out
      </span>
    );
  }

  const waUrl = buildWhatsAppBookingUrl({
    whatsappNumber,
    tripTitle,
    dates,
    tripUrl,
    slots: 1,
  });

  function handleConfirmRedirect() {
    fetch(`${API_URL}/trips/${tripId}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'WHATSAPP_CLICK' }),
      keepalive: true,
    }).catch(() => {});

    setShowNotice(false);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowNotice(true)}
        className="min-h-[44px] rounded-full bg-sun-400 px-7 py-3 text-sm font-semibold text-ink shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-sky-600"
      >
        Book my slot
      </button>

      {showNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-ink">Continue to WhatsApp</h3>
            <p className="mt-2 text-sm text-slate">
              You are leaving Creator Trips to chat directly with the creator on WhatsApp. They
              will confirm your slot availability and share payment details directly.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowNotice(false)}
                className="min-h-[44px] rounded-full border border-sky-300 px-5 py-2 text-sm font-medium text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRedirect}
                className="min-h-[44px] rounded-full bg-sun-400 px-5 py-2 text-sm font-semibold text-ink"
              >
                Open WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
