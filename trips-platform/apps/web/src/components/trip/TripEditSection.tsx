"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { LANDING_CSS } from "../landing/styles";
import { RipplePulseLoader } from "../ui/ripple-pulse-loader";

interface TripMediaItem {
  id: string;
  url: string;
  kind: "COVER" | "GALLERY";
  position: number;
}

interface EditableTrip {
  id: string;
  slug: string;
  title: string;
  destination: string;
  description?: string | null;
  startDate: string;
  endDate: string;
  pricePerSlotInr: number;
  totalSlots: number;
  slotsLeft: number;
  difficulty?: string | null;
  fitnessLevel?: string | null;
  bookingDeadline?: string | null;
  inclusions?: string[];
  exclusions?: string[];
  safetyNotes?: string | null;
  termsText?: string | null;
  media?: TripMediaItem[];
}

function toDateInput(iso?: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function TripEditSection({
  tripId,
  backHref = "/creator",
}: {
  tripId: string;
  backHref?: string;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bookingDeadline, setBookingDeadline] = useState("");
  const [pricePerSlotInr, setPricePerSlotInr] = useState(0);
  const [totalSlots, setTotalSlots] = useState(12);
  const [slotsLeft, setSlotsLeft] = useState(12);
  const [difficulty, setDifficulty] = useState("Moderate");
  const [fitnessLevel, setFitnessLevel] = useState("");
  const [inclusionsText, setInclusionsText] = useState("");
  const [exclusionsText, setExclusionsText] = useState("");
  const [safetyNotes, setSafetyNotes] = useState("");
  const [termsText, setTermsText] = useState("");

  const [media, setMedia] = useState<TripMediaItem[]>([]);
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newMediaKind, setNewMediaKind] = useState<"COVER" | "GALLERY">("GALLERY");
  const [mediaBusy, setMediaBusy] = useState(false);

  useEffect(() => {
    if (!tripId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    apiRequest<EditableTrip>(`/trips/${encodeURIComponent(tripId)}`, {
      method: "GET",
    })
      .then((trip) => {
        if (cancelled) return;
        setSlug(trip.slug ?? "");
        setTitle(trip.title ?? "");
        setDestination(trip.destination ?? "");
        setDescription(trip.description ?? "");
        setStartDate(toDateInput(trip.startDate));
        setEndDate(toDateInput(trip.endDate));
        setBookingDeadline(toDateInput(trip.bookingDeadline));
        setPricePerSlotInr(Number(trip.pricePerSlotInr ?? 0));
        setTotalSlots(Number(trip.totalSlots ?? 12));
        setSlotsLeft(Number(trip.slotsLeft ?? 0));
        setDifficulty(trip.difficulty || "Moderate");
        setFitnessLevel(trip.fitnessLevel ?? "");
        setInclusionsText((trip.inclusions ?? []).join("\n"));
        setExclusionsText((trip.exclusions ?? []).join("\n"));
        setSafetyNotes(trip.safetyNotes ?? "");
        setTermsText(trip.termsText ?? "");
        setMedia(trip.media ?? []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load trip.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tripId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await apiRequest(`/trips/${encodeURIComponent(tripId)}`, {
        method: "PATCH",
        body: {
          title: title.trim(),
          destination: destination.trim(),
          description: description.trim(),
          startDate: startDate ? new Date(startDate).toISOString() : undefined,
          endDate: endDate ? new Date(endDate).toISOString() : undefined,
          bookingDeadline: bookingDeadline
            ? new Date(bookingDeadline).toISOString()
            : null,
          pricePerSlotInr: Number(pricePerSlotInr),
          totalSlots: Number(totalSlots),
          difficulty,
          fitnessLevel: fitnessLevel.trim() || null,
          inclusions: inclusionsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          exclusions: exclusionsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          safetyNotes: safetyNotes.trim() || null,
          termsText: termsText.trim() || null,
        },
      });

      await apiRequest(`/trips/${encodeURIComponent(tripId)}/slots`, {
        method: "PATCH",
        body: { slotsLeft: Number(slotsLeft) },
      });

      setSuccess("Trip updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update trip.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddMedia() {
    const url = newMediaUrl.trim();
    if (!url) return;

    setMediaBusy(true);
    setError(null);
    setSuccess(null);

    try {
      const created = await apiRequest<TripMediaItem>(
        `/trips/${encodeURIComponent(tripId)}/media`,
        {
          method: "POST",
          body: { url, kind: newMediaKind, position: media.length },
        }
      );

      setMedia((prev) => {
        const demoted =
          newMediaKind === "COVER"
            ? prev.map((m) =>
                m.kind === "COVER" ? { ...m, kind: "GALLERY" as const } : m
              )
            : prev;
        return [...demoted, created];
      });
      setNewMediaUrl("");
      setSuccess("Media added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add media.");
    } finally {
      setMediaBusy(false);
    }
  }

  async function handleDeleteMedia(mediaId: string) {
    setMediaBusy(true);
    setError(null);
    setSuccess(null);

    try {
      await apiRequest(
        `/trips/${encodeURIComponent(tripId)}/media/${encodeURIComponent(mediaId)}`,
        { method: "DELETE" }
      );
      setMedia((prev) => prev.filter((m) => m.id !== mediaId));
      setSuccess("Media removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete media.");
    } finally {
      setMediaBusy(false);
    }
  }

  const inputClass =
    "mt-1.5 w-full rounded-2xl bg-white dark:bg-[#0b0e14] px-4 py-2.5 text-[13.5px] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]";
  const labelClass =
    "block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8b919b]";

  return (
    <main className="hj-root min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 pb-24 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      <style>{LANDING_CSS}</style>

      <section className="mx-auto max-w-[1040px] px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex h-[34px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em]">
              Creator Studio · Edit Expedition
            </span>
            <h1 className="mt-4 text-[34px] sm:text-[44px] font-medium leading-[1.04] tracking-[-0.04em]">
              Update trip{" "}
              <span className="font-serif italic font-semibold tracking-[-0.025em] text-[#1b2236] dark:text-[#dfe5f3]">
                details.
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {slug && (
              <a
                href={`/trips/${slug}`}
                className="inline-flex h-[42px] items-center rounded-full bg-[#f3f4f6] dark:bg-[#141922] px-5 text-[13px] font-medium"
              >
                View Live Page
              </a>
            )}
            <a
              href={backHref}
              className="inline-flex h-[42px] items-center rounded-full bg-white dark:bg-[#0b0e14] px-5 text-[13px] font-medium ring-1 ring-[#e7e8eb] dark:ring-[#222836]"
            >
              Back
            </a>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-14 text-center text-[14px] text-[#8b919b]">
            {/* Loading trip details... */}
            <RipplePulseLoader />
          </div>
        ) : (
          <>
            {error && (
              <div className="mt-6 rounded-2xl bg-red-500/10 px-4 py-3 text-[13.5px] font-medium text-red-600 dark:text-red-400">
                {error}
              </div>
            )}
            {success && (
              <div className="mt-6 rounded-2xl bg-emerald-500/10 px-4 py-3 text-[13.5px] font-medium text-emerald-700 dark:text-emerald-400">
                {success}
              </div>
            )}

            <form
              onSubmit={handleSave}
              className="mt-8 space-y-6 rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Destination</label>
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Booking Deadline</label>
                  <input
                    type="date"
                    value={bookingDeadline}
                    onChange={(e) => setBookingDeadline(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
                <div>
                  <label className={labelClass}>Price / Slot (INR)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={pricePerSlotInr}
                    onChange={(e) => setPricePerSlotInr(Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Total Slots</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={totalSlots}
                    onChange={(e) => setTotalSlots(Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Slots Left</label>
                  <input
                    type="number"
                    min={0}
                    max={totalSlots}
                    required
                    value={slotsLeft}
                    onChange={(e) => setSlotsLeft(Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className={inputClass}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Challenging">Challenging</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Inclusions (one per line)</label>
                  <textarea
                    rows={4}
                    value={inclusionsText}
                    onChange={(e) => setInclusionsText(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Exclusions (one per line)</label>
                  <textarea
                    rows={4}
                    value={exclusionsText}
                    onChange={(e) => setExclusionsText(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Safety Notes</label>
                  <textarea
                    rows={3}
                    value={safetyNotes}
                    onChange={(e) => setSafetyNotes(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Terms &amp; Policies</label>
                  <textarea
                    rows={3}
                    value={termsText}
                    onChange={(e) => setTermsText(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-[44px] rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-7 text-[13px] font-medium text-white dark:text-[#0b0e14] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>

            {/* Media Management */}
            <div className="mt-8 rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em]">
                Trip Media
              </h2>
              <p className="mt-1 text-[13px] text-[#8b919b]">
                Setting a new image as <b>COVER</b> automatically demotes the old
                cover to <b>GALLERY</b>.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input
                  type="url"
                  placeholder="https://res.cloudinary.com/..."
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  className="h-[42px] flex-1 rounded-full bg-white dark:bg-[#0b0e14] px-4 text-[13px] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
                <select
                  value={newMediaKind}
                  onChange={(e) =>
                    setNewMediaKind(e.target.value as "COVER" | "GALLERY")
                  }
                  className="h-[42px] rounded-full bg-white dark:bg-[#0b0e14] px-4 text-[13px] font-medium ring-1 ring-[#e7e8eb] dark:ring-[#222836]"
                >
                  <option value="COVER">COVER</option>
                  <option value="GALLERY">GALLERY</option>
                </select>
                <button
                  type="button"
                  disabled={mediaBusy || !newMediaUrl.trim()}
                  onClick={handleAddMedia}
                  className="h-[42px] rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-6 text-[13px] font-medium text-white dark:text-[#0b0e14] disabled:opacity-50"
                >
                  Add Image
                </button>
              </div>

              {media.length === 0 ? (
                <p className="mt-6 text-[13.5px] text-[#8b919b]">
                  No images attached yet.
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {media.map((m) => (
                    <div
                      key={m.id}
                      className="overflow-hidden rounded-2xl bg-white dark:bg-[#0b0e14] ring-1 ring-[#e7e8eb] dark:ring-[#222836]"
                    >
                      <img
                        src={m.url}
                        alt={m.kind}
                        className="h-40 w-full object-cover"
                      />
                      <div className="flex items-center justify-between px-3 py-2.5">
                        <span className="rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em]">
                          {m.kind}
                        </span>
                        <button
                          type="button"
                          disabled={mediaBusy}
                          onClick={() => handleDeleteMedia(m.id)}
                          className="text-[12px] font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
