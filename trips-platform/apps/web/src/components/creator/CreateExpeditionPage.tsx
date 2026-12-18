"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { creatorsApi } from "@/lib/api/creators";
import { uploadToCloudinary } from "@/lib/cloudinary";
import type {
  NewExpeditionPayload,
  TripCostInput,
  TripDayInput,
} from "./types";

export default function CreateExpeditionPage() {
  const router = useRouter();

  // 1. Core Trip Details (`Trip` table)
  const [title, setTitle] = useState("");
  const [region, setRegion] = useState("");
  const [category, setCategory] =
    useState<NewExpeditionPayload["category"]>("Himalayas");
  const [difficulty, setDifficulty] =
    useState<NonNullable<NewExpeditionPayload["difficulty"]>>("Moderate");
  const [fitnessLevel, setFitnessLevel] = useState("Beginner-friendly");
  const [departureDate, setDepartureDate] = useState("2027-03-15");
  const [bookingDeadline, setBookingDeadline] = useState("");
  const [days, setDays] = useState(5);
  const [priceInr, setPriceInr] = useState(14500);
  const [totalSeats, setTotalSeats] = useState(12);
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [safetyNotes, setSafetyNotes] = useState("");
  const [termsText, setTermsText] = useState("");

  // `Trip.inclusions` & `Trip.exclusions` (String[])
  const [inclusions, setInclusions] = useState<string[]>([
    "Handpicked group stays",
    "Local transfers & guided experiences",
  ]);
  const [exclusions, setExclusions] = useState<string[]>([
    "Flights / train tickets to pickup point",
  ]);

  // 2. TripMedia (Raw Cloudinary Upload + Direct URLs)
  const [mediaUrls, setMediaUrls] = useState<string[]>([""]);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // 3. TripCost (Cost breakdown rows with required `category`)
  const [costs, setCosts] = useState<TripCostInput[]>([
    {
      category: "STAY",
      label: "Handpicked group stays",
      amountInr: 0,
      included: true,
    },
    {
      category: "TRANSPORT",
      label: "Local transfers & guided experiences",
      amountInr: 0,
      included: true,
    },
    {
      category: "OTHER",
      label: "Flights / train tickets to pickup point",
      amountInr: 0,
      included: false,
    },
  ]);

  // 4. Itinerary -> ItineraryDay -> Stop
  const [itinerary, setItinerary] = useState<TripDayInput[]>([
    {
      dayNumber: 1,
      title: "Arrival & Group Briefing",
      notes: "Meet the host, check in to base stay, and evening orientation.",
      stops: [{ name: "Base Camp Check-in", startTime: "02:00 PM", notes: "" }],
    },
  ]);

  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync number of day rows when user changes `days`
  const handleDaysChange = (nextDays: number) => {
    const safe = Math.max(1, Math.min(21, nextDays || 1));
    setDays(safe);
    setItinerary((prev) => {
      if (safe > prev.length) {
        const added = Array.from({ length: safe - prev.length }, (_, i) => ({
          dayNumber: prev.length + i + 1,
          title: `Day ${prev.length + i + 1} · Exploring ${region || "Destination"}`,
          notes: "",
          stops: [],
        }));
        return [...prev, ...added];
      }
      return prev.slice(0, safe);
    });
  };

  // String array helpers (`inclusions` / `exclusions`)
  const updateListItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    idx: number,
    val: string
  ) => setter((prev) => prev.map((item, i) => (i === idx ? val : item)));

  const addListItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => setter((prev) => [...prev, ""]);

  const removeListItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    idx: number
  ) => setter((prev) => prev.filter((_, i) => i !== idx));

  // Media helpers
  const updateMedia = (idx: number, val: string) =>
    setMediaUrls((prev) => prev.map((u, i) => (i === idx ? val : u)));
  const addMedia = () => setMediaUrls((prev) => [...prev, ""]);
  const removeMedia = (idx: number) =>
    setMediaUrls((prev) => prev.filter((_, i) => i !== idx));

  const handleRawImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploadingMedia(true);

    try {
      const uploaded = await Promise.all(
        Array.from(files).map((file) => uploadToCloudinary(file))
      );
      setMediaUrls((prev) => {
        const cleaned = prev.filter((u) => u.trim().length > 0);
        return [...cleaned, ...uploaded];
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload image(s)."
      );
    } finally {
      setUploadingMedia(false);
    }
  };

  // Cost helpers
  const updateCost = (idx: number, patch: Partial<TripCostInput>) =>
    setCosts((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  const addCost = (included: boolean) =>
    setCosts((prev) => [
      ...prev,
      {
        category: included ? "INCLUSION" : "EXCLUSION",
        label: "",
        amountInr: 0,
        included,
      },
    ]);
  const removeCost = (idx: number) =>
    setCosts((prev) => prev.filter((_, i) => i !== idx));

  // Day & Stop helpers
  const updateDay = (idx: number, patch: Partial<TripDayInput>) =>
    setItinerary((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, ...patch } : d))
    );
  const addStop = (dayIdx: number) =>
    setItinerary((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? {
              ...d,
              stops: [...d.stops, { name: "", startTime: "", notes: "" }],
            }
          : d
      )
    );
  const updateStop = (
    dayIdx: number,
    stopIdx: number,
    patch: Partial<TripDayInput["stops"][number]>
  ) =>
    setItinerary((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? {
              ...d,
              stops: d.stops.map((s, si) =>
                si === stopIdx ? { ...s, ...patch } : s
              ),
            }
          : d
      )
    );
  const removeStop = (dayIdx: number, stopIdx: number) =>
    setItinerary((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? { ...d, stops: d.stops.filter((_, si) => si !== stopIdx) }
          : d
      )
    );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !region.trim() || publishing || uploadingMedia) return;

    setError(null);
    setPublishing(true);

    try {
      const cleanMedia = mediaUrls.map((u) => u.trim()).filter(Boolean);
      const cleanCosts = costs
        .filter((c) => c.label.trim().length > 0)
        .map((c) => ({
          ...c,
          category:
            c.category?.trim() || (c.included ? "INCLUSION" : "EXCLUSION"),
          label: c.label.trim(),
          amountInr: Number(c.amountInr) || 0,
        }));
      const cleanInclusions = inclusions.map((s) => s.trim()).filter(Boolean);
      const cleanExclusions = exclusions.map((s) => s.trim()).filter(Boolean);
      const cleanItinerary = itinerary.map((d, idx) => ({
        dayNumber: idx + 1,
        title: d.title.trim() || `Day ${idx + 1}`,
        notes: d.notes?.trim() || undefined,
        stops: d.stops.filter((s) => s.name.trim().length > 0),
      }));

      await creatorsApi.createTrip({
        title: title.trim(),
        region: region.trim(),
        category,
        difficulty,
        fitnessLevel: fitnessLevel.trim() || undefined,
        departureDate,
        bookingDeadline: bookingDeadline || undefined,
        days,
        priceInr,
        totalSeats,
        summary:
          summary.trim() ||
          "Curated small-group expedition hosted directly with zero commission.",
        description: description.trim() || undefined,
        inclusions: cleanInclusions,
        exclusions: cleanExclusions,
        safetyNotes: safetyNotes.trim() || undefined,
        termsText: termsText.trim() || undefined,
        mediaUrls: cleanMedia,
        costs: cleanCosts,
        itinerary: cleanItinerary,
      });

      router.push("/creator/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not publish expedition. Please check all fields."
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      <div className="mx-auto max-w-[1040px] space-y-6 px-4 pb-28 sm:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <a
              href="/creator/dashboard"
              className="inline-flex h-9 items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[12px] font-medium hover:bg-[#e7e8eb]"
            >
              ← Back to Creator Studio
            </a>
            <h1 className="mt-3 text-[32px] sm:text-[40px] font-medium leading-[1.06] tracking-[-0.04em]">
              Publish a new{" "}
              <span className="font-serif italic font-semibold text-[#2f6bff]">
                expedition.
              </span>
            </h1>
            <p className="mt-1.5 text-[14px] text-[#8b919b]">
              Fill in every section below—overview, logistics, safety,
              inclusions, media, cost breakdown, and day-by-day stops.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-[18px] bg-red-500/10 px-5 py-3.5 text-[13px] font-medium text-red-600 dark:text-red-400 ring-1 ring-red-500/20"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* SECTION 1: Core Trip Details (`Trip` table) */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 space-y-5">
            <div>
              <span className="inline-flex h-[28px] items-center rounded-full bg-white dark:bg-[#171c26] px-3 text-[10px] font-semibold uppercase tracking-[0.08em]">
                Section 1 · Core Details
              </span>
              <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em]">
                Expedition overview &amp; batch pricing
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                  Expedition Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Zanskar Frozen River & Padum Loop"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-[46px] w-full rounded-[15px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                  Destination / Region *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ladakh, J&K"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="h-[46px] w-full rounded-[15px] bg-white dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as NewExpeditionPayload["category"]
                      )
                    }
                    className="h-[46px] w-full rounded-[15px] bg-white dark:bg-[#0b0e14] px-3 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  >
                    <option value="Himalayas">Himalayas</option>
                    <option value="Northeast">Northeast</option>
                    <option value="Coastal">Coastal</option>
                    <option value="Heritage">Heritage</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) =>
                      setDifficulty(
                        e.target.value as NonNullable<
                          NewExpeditionPayload["difficulty"]
                        >
                      )
                    }
                    className="h-[46px] w-full rounded-[15px] bg-white dark:bg-[#0b0e14] px-3 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Challenging">Challenging</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="h-[44px] w-full rounded-[14px] bg-white dark:bg-[#0b0e14] px-3 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                  Days *
                </label>
                <input
                  type="number"
                  min={1}
                  max={21}
                  value={days}
                  onChange={(e) => handleDaysChange(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[14px] bg-white dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                  Price / Slot (₹) *
                </label>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={priceInr}
                  onChange={(e) => setPriceInr(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[14px] bg-white dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                  Total Slots *
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(Number(e.target.value))}
                  className="h-[44px] w-full rounded-[14px] bg-white dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                Short Summary (shown on hero banner &amp; WhatsApp preview)
              </label>
              <textarea
                rows={2}
                placeholder="Key highlights, stays, and pickup point..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-[15px] bg-white dark:bg-[#0b0e14] p-3.5 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                Full Description
              </label>
              <textarea
                rows={3}
                placeholder="Detailed story, vibe, and who this trip is best suited for..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-[15px] bg-white dark:bg-[#0b0e14] p-3.5 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>
          </section>

          {/* SECTION 1B: Logistics, Fitness, Safety & Terms (`Trip` table) */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 space-y-5">
            <div>
              <span className="inline-flex h-[28px] items-center rounded-full bg-white dark:bg-[#171c26] px-3 text-[10px] font-semibold uppercase tracking-[0.08em]">
                Section 2 · Logistics &amp; Safety
              </span>
              <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em]">
                Booking deadline, fitness &amp; terms
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                  Booking Deadline (optional)
                </label>
                <input
                  type="date"
                  value={bookingDeadline}
                  onChange={(e) => setBookingDeadline(e.target.value)}
                  className="h-[46px] w-full rounded-[15px] bg-white dark:bg-[#0b0e14] px-4 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                  Fitness Level (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Moderate stamina (5–8 km daily walk)"
                  value={fitnessLevel}
                  onChange={(e) => setFitnessLevel(e.target.value)}
                  className="h-[46px] w-full rounded-[15px] bg-white dark:bg-[#0b0e14] px-4 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                  Safety Notes (optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Acclimatization plan, gear advisories, medical notes..."
                  value={safetyNotes}
                  onChange={(e) => setSafetyNotes(e.target.value)}
                  className="w-full rounded-[15px] bg-white dark:bg-[#0b0e14] p-3.5 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                  Booking &amp; Cancellation Terms (optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g., 50% advance to reserve seat, refundable up to 14 days prior..."
                  value={termsText}
                  onChange={(e) => setTermsText(e.target.value)}
                  className="w-full rounded-[15px] bg-white dark:bg-[#0b0e14] p-3.5 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                />
              </div>
            </div>
          </section>

          {/* SECTION 2B: Highlights — Inclusions & Exclusions (`Trip.inclusions` / `Trip.exclusions`) */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 space-y-5">
            <div>
              <span className="inline-flex h-[28px] items-center rounded-full bg-white dark:bg-[#171c26] px-3 text-[10px] font-semibold uppercase tracking-[0.08em]">
                Section 3 · Inclusions &amp; Exclusions
              </span>
              <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em]">
                Trip highlights checklist
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Inclusions
                  </span>
                  <button
                    type="button"
                    onClick={() => addListItem(setInclusions)}
                    className="text-[12px] font-semibold text-[#2f6bff] hover:underline"
                  >
                    + Add
                  </button>
                </div>
                {inclusions.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g., 3 nights boutique villa stay"
                      value={item}
                      onChange={(e) =>
                        updateListItem(setInclusions, idx, e.target.value)
                      }
                      className="h-[40px] flex-1 rounded-[12px] bg-white dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem(setInclusions, idx)}
                      aria-label="Remove inclusion"
                      className="flex h-[40px] w-[36px] items-center justify-center rounded-[12px] text-[#8b919b] hover:text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#8b919b]">
                    Exclusions
                  </span>
                  <button
                    type="button"
                    onClick={() => addListItem(setExclusions)}
                    className="text-[12px] font-semibold text-[#2f6bff] hover:underline"
                  >
                    + Add
                  </button>
                </div>
                {exclusions.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Flights to pickup city"
                      value={item}
                      onChange={(e) =>
                        updateListItem(setExclusions, idx, e.target.value)
                      }
                      className="h-[40px] flex-1 rounded-[12px] bg-white dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem(setExclusions, idx)}
                      aria-label="Remove exclusion"
                      className="flex h-[40px] w-[36px] items-center justify-center rounded-[12px] text-[#8b919b] hover:text-red-500"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 4: Media (`TripMedia` table — Raw Upload + Direct URL) */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex h-[28px] items-center rounded-full bg-white dark:bg-[#171c26] px-3 text-[10px] font-semibold uppercase tracking-[0.08em]">
                  Section 4 · TripMedia
                </span>
                <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em]">
                  Cover &amp; gallery images
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#8b919b]">
                  Upload raw photos directly to Cloudinary (max 8 MB · JPG, PNG, WebP, AVIF) or paste image URLs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center rounded-full bg-[#2f6bff] px-4 text-[12px] font-semibold text-white transition-opacity hover:opacity-90">
                  {uploadingMedia ? "Uploading..." : "↑ Upload Raw Image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    disabled={uploadingMedia}
                    onChange={(e) => {
                      handleRawImageUpload(e.target.files);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={addMedia}
                  className="h-9 rounded-full bg-white dark:bg-[#171c26] px-4 text-[12px] font-semibold hover:bg-[#0f141c] hover:text-white transition-colors"
                >
                  + Add Image URL
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {mediaUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-[16px] bg-white dark:bg-[#0b0e14] p-2.5"
                >
                  {url.trim() ? (
                    <img
                      src={url}
                      alt={
                        idx === 0
                          ? "Cover preview"
                          : `Gallery preview ${idx + 1}`
                      }
                      className="h-12 w-16 shrink-0 rounded-[10px] object-cover bg-[#f3f4f6] dark:bg-[#141922]"
                    />
                  ) : (
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-[10px] bg-[#f3f4f6] dark:bg-[#141922] text-[10px] font-medium text-[#8b919b]">
                      {idx === 0 ? "Cover" : `#${idx + 1}`}
                    </div>
                  )}

                  <input
                    type="url"
                    placeholder={
                      idx === 0
                        ? "Cover image URL (or use ↑ Upload Raw Image above)"
                        : "Gallery image URL (https://...)"
                    }
                    value={url}
                    onChange={(e) => updateMedia(idx, e.target.value)}
                    className="h-[40px] flex-1 rounded-[12px] bg-[#f3f4f6] dark:bg-[#141922] px-3.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  />

                  {mediaUrls.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedia(idx)}
                      aria-label="Remove image"
                      className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[12px] text-[#8b919b] hover:bg-red-500/10 hover:text-red-500 transition-colors"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 5: Cost Breakdown (`TripCost` table) */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex h-[28px] items-center rounded-full bg-white dark:bg-[#171c26] px-3 text-[10px] font-semibold uppercase tracking-[0.08em]">
                  Section 5 · TripCost
                </span>
                <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em]">
                  Detailed cost breakdown
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => addCost(true)}
                  className="h-9 rounded-full bg-emerald-500/15 px-3.5 text-[12px] font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  + Included Cost
                </button>
                <button
                  type="button"
                  onClick={() => addCost(false)}
                  className="h-9 rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[12px] font-semibold"
                >
                  + Excluded Cost
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {costs.map((cost, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-[16px] bg-white dark:bg-[#0b0e14] p-3 sm:grid-cols-12 sm:items-center"
                >
                  <select
                    value={
                      cost.category ||
                      (cost.included ? "INCLUSION" : "EXCLUSION")
                    }
                    onChange={(e) =>
                      updateCost(idx, { category: e.target.value })
                    }
                    className="h-[40px] rounded-[12px] bg-[#f3f4f6] dark:bg-[#141922] px-2.5 text-[12.5px] sm:col-span-2"
                  >
                    <option value="STAY">Stay</option>
                    <option value="TRANSPORT">Transport</option>
                    <option value="FOOD">Food</option>
                    <option value="ACTIVITY">Activity</option>
                    <option value="INCLUSION">Inclusion</option>
                    <option value="EXCLUSION">Exclusion</option>
                    <option value="OTHER">Other</option>
                  </select>
                  <input
                    type="text"
                    placeholder="e.g., 4 nights in heated homestay"
                    value={cost.label}
                    onChange={(e) => updateCost(idx, { label: e.target.value })}
                    className="h-[40px] rounded-[12px] bg-[#f3f4f6] dark:bg-[#141922] px-3 text-[13px] sm:col-span-5 focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Add-on ₹ (0 if free)"
                    value={cost.amountInr}
                    onChange={(e) =>
                      updateCost(idx, { amountInr: Number(e.target.value) })
                    }
                    className="h-[40px] rounded-[12px] bg-[#f3f4f6] dark:bg-[#141922] px-3 text-[13px] sm:col-span-2 focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  />
                  <select
                    value={cost.included ? "true" : "false"}
                    onChange={(e) =>
                      updateCost(idx, { included: e.target.value === "true" })
                    }
                    className="h-[40px] rounded-[12px] bg-[#f3f4f6] dark:bg-[#141922] px-2.5 text-[12.5px] sm:col-span-2"
                  >
                    <option value="true">Included</option>
                    <option value="false">Excluded</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeCost(idx)}
                    aria-label="Remove cost row"
                    className="h-[40px] rounded-[12px] text-[#8b919b] hover:text-red-500 sm:col-span-1"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 6: Day-by-Day Itinerary & Stops (`Itinerary`, `ItineraryDay`, `Stop`) */}
          <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="inline-flex h-[28px] items-center rounded-full bg-white dark:bg-[#171c26] px-3 text-[10px] font-semibold uppercase tracking-[0.08em]">
                  Section 6 · Itinerary &amp; Stops
                </span>
                <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em]">
                  Day-by-day plan ({itinerary.length} days)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => handleDaysChange(days + 1)}
                className="h-9 rounded-full bg-white dark:bg-[#171c26] px-4 text-[12px] font-semibold hover:bg-[#0f141c] hover:text-white transition-colors"
              >
                + Add Day
              </button>
            </div>

            <div className="space-y-4">
              {itinerary.map((day, dIdx) => (
                <div
                  key={dIdx}
                  className="rounded-[22px] bg-white dark:bg-[#0b0e14] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex h-7 items-center rounded-full bg-[#0f141c] px-3 text-[10.5px] font-semibold uppercase text-white">
                      Day {dIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => addStop(dIdx)}
                      className="text-[12px] font-semibold text-[#2f6bff] hover:underline"
                    >
                      + Add Stop
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder={`Day ${dIdx + 1} title (e.g., Signature 5-Beach Coastal Trek)`}
                    value={day.title}
                    onChange={(e) => updateDay(dIdx, { title: e.target.value })}
                    className="h-[44px] w-full rounded-[14px] bg-[#f3f4f6] dark:bg-[#141922] px-4 text-[13.5px] font-medium focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  />

                  <textarea
                    rows={2}
                    placeholder="Day notes, travel leg, meals, stay info..."
                    value={day.notes || ""}
                    onChange={(e) => updateDay(dIdx, { notes: e.target.value })}
                    className="w-full rounded-[14px] bg-[#f3f4f6] dark:bg-[#141922] p-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                  />

                  {day.stops.length > 0 && (
                    <div className="space-y-2 border-t border-[#e7e8eb] dark:border-[#1f2633] pt-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8b919b]">
                        Stops
                      </div>
                      {day.stops.map((stop, sIdx) => (
                        <div
                          key={sIdx}
                          className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            placeholder="Stop name (e.g., Belekan Beach)"
                            value={stop.name}
                            onChange={(e) =>
                              updateStop(dIdx, sIdx, { name: e.target.value })
                            }
                            className="h-[38px] rounded-[11px] bg-[#f3f4f6] dark:bg-[#141922] px-3 text-[12.5px] sm:col-span-5"
                          />
                          <input
                            type="text"
                            placeholder="Time (e.g., 07:30 AM)"
                            value={stop.startTime || ""}
                            onChange={(e) =>
                              updateStop(dIdx, sIdx, {
                                startTime: e.target.value,
                              })
                            }
                            className="h-[38px] rounded-[11px] bg-[#f3f4f6] dark:bg-[#141922] px-3 text-[12.5px] sm:col-span-3"
                          />
                          <input
                            type="text"
                            placeholder="Notes"
                            value={stop.notes || ""}
                            onChange={(e) =>
                              updateStop(dIdx, sIdx, { notes: e.target.value })
                            }
                            className="h-[38px] rounded-[11px] bg-[#f3f4f6] dark:bg-[#141922] px-3 text-[12.5px] sm:col-span-3"
                          />
                          <button
                            type="button"
                            onClick={() => removeStop(dIdx, sIdx)}
                            className="h-[38px] text-[#8b919b] hover:text-red-500 sm:col-span-1"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <a
              href="/creator/dashboard"
              className="inline-flex h-[50px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-6 text-[13.5px] font-medium"
            >
              Cancel
            </a>
            <button
              type="submit"
              disabled={publishing || uploadingMedia}
              className="inline-flex h-[50px] items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-8 text-[14px] font-semibold text-white dark:text-[#0b0e14] hover:bg-[#2f6bff] hover:text-white transition-colors disabled:opacity-50"
            >
              {publishing
                ? "Publishing Expedition..."
                : uploadingMedia
                ? "Uploading Images..."
                : "Publish Expedition →"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
