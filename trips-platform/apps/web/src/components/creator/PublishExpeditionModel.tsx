"use client";

import { useState, type FormEvent } from "react";
import type { NewExpeditionPayload } from "./types";

export function PublishExpeditionModal({
  open,
  onClose,
  onPublish,
}: {
  open: boolean;
  onClose: () => void;
  onPublish: (payload: NewExpeditionPayload) => Promise<void> | void;
}) {
  const [title, setTitle] = useState("");
  const [region, setRegion] = useState("");
  const [category, setCategory] =
    useState<NewExpeditionPayload["category"]>("Himalayas");
  const [departureDate, setDepartureDate] = useState("2027-03-15");
  const [days, setDays] = useState(5);
  const [priceInr, setPriceInr] = useState(14500);
  const [totalSeats, setTotalSeats] = useState(12);
  const [summary, setSummary] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !region.trim() || publishing) return;

    setError(null);
    setPublishing(true);

    try {
      await onPublish({
        title: title.trim(),
        region: region.trim(),
        category,
        departureDate: departureDate || new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
        days,
        priceInr,
        totalSeats,
        summary:
          summary.trim() ||
          "Curated small-group expedition hosted directly with zero commission.",
      });

      setTitle("");
      setRegion("");
      setSummary("");
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not publish expedition. Please try again."
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Publish New Expedition"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-[560px] rounded-[30px] bg-white dark:bg-[#141922] p-7 sm:p-8 text-[#0f141c] dark:text-[#eef0f4] shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-[30px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
            New Departure Batch
          </span>
          <button
            type="button"
            disabled={publishing}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] text-[15px] hover:bg-[#0f141c] hover:text-white transition-colors disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <h2 className="mt-3 text-[26px] font-medium tracking-[-0.035em]">
          Publish{" "}
          <span className="font-serif italic font-semibold">
            an expedition.
          </span>
        </h2>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-[14px] bg-red-500/10 px-4 py-3 text-[12.5px] font-medium text-red-600 dark:text-red-400 ring-1 ring-red-500/20"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
              Expedition Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Zanskar Frozen River & Padum Loop"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-[46px] w-full rounded-[15px] bg-[#f3f4f6] dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                Region / State
              </label>
              <input
                type="text"
                required
                placeholder="Ladakh, J&K"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-[46px] w-full rounded-[15px] bg-[#f3f4f6] dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as NewExpeditionPayload["category"])
                }
                className="h-[46px] w-full rounded-[15px] bg-[#f3f4f6] dark:bg-[#0b0e14] px-4 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              >
                <option value="Himalayas">Himalayas</option>
                <option value="Northeast">Northeast</option>
                <option value="Coastal">Coastal</option>
                <option value="Heritage">Heritage</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                Start Date
              </label>
              <input
                type="date"
                required
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="h-[44px] w-full rounded-[14px] bg-[#f3f4f6] dark:bg-[#0b0e14] px-3 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                Days
              </label>
              <input
                type="number"
                min={1}
                max={21}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="h-[44px] w-full rounded-[14px] bg-[#f3f4f6] dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                Price (₹)
              </label>
              <input
                type="number"
                min={500}
                step={500}
                value={priceInr}
                onChange={(e) => setPriceInr(Number(e.target.value))}
                className="h-[44px] w-full rounded-[14px] bg-[#f3f4f6] dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#8b919b]">
                Batch Size
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="h-[44px] w-full rounded-[14px] bg-[#f3f4f6] dark:bg-[#0b0e14] px-3 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11.5px] font-medium text-[#8b919b]">
              Route Overview
            </label>
            <textarea
              rows={2}
              placeholder="Key highlights, stays, and pickup point..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-[15px] bg-[#f3f4f6] dark:bg-[#0b0e14] p-3.5 text-[13.5px] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={publishing}
              onClick={onClose}
              className="h-[46px] rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-5 text-[13px] font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={publishing}
              className="h-[46px] rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-6 text-[13.5px] font-medium text-white dark:text-[#0b0e14] hover:bg-[#2f6bff] hover:text-white transition-colors disabled:opacity-50"
            >
              {publishing ? "Publishing..." : "Publish Batch →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
