"use client";

import { Arrow } from "../landing/Icons";
import type { CreatorExpedition } from "./types";

function resolveImageUrl(src: string | undefined, assetBase: string): string {
  if (!src) return "";
  if (/^https?:\/\//i.test(src) || src.startsWith("data:")) return src;
  return `${assetBase}${src}`;
}

export function TripCatalogCard({
  trip,
  assetBase,
  hidden = false,
  onOpenAction,
}: {
  trip: CreatorExpedition & {
    pricePerSlotInr?: number;
    coverUrl?: string | null;
    startDate?: string;
    endDate?: string;
    description?: string;
    media?: { url: string }[];
  };
  assetBase: string;
  hidden?: boolean;
  onOpenAction: (el: HTMLElement) => void;
}) {
  const rawImg = trip.image || trip.coverUrl || trip.media?.[0]?.url || "";
  const imgSrc = resolveImageUrl(rawImg, assetBase);

  const rawPrice = trip.priceInr ?? trip.pricePerSlotInr ?? 0;
  const priceLabel = `₹${Number(rawPrice).toLocaleString("en-IN")}`;

  const start = trip.startDate ? new Date(trip.startDate) : null;
  const end = trip.endDate ? new Date(trip.endDate) : null;

  const departureLabel =
    trip.nextDeparture ||
    (start
      ? start.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "Upcoming");

  const computedDays =
    trip.days ??
    (start && end
      ? Math.max(
          1,
          Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
        )
      : undefined);
  const daysLabel = computedDays ? `${computedDays} Days` : "Upcoming";

  const summaryText = trip.summary || trip.description?.slice(0, 140) || "";

  return (
    <div
      className="hj-card"
      data-center=""
      data-hide={hidden ? "" : undefined}
      role="button"
      tabIndex={0}
      aria-label={`Explore ${trip.title}`}
      style={{
        position: "relative",
        left: "auto",
        top: "auto",
        margin: 0,
        width: "100%",
        height: 488,
        transform: "none",
        opacity: hidden ? 0 : 1,
        pointerEvents: hidden ? "none" : "auto",
        cursor: "pointer",
        background: imgSrc
          ? undefined
          : "linear-gradient(145deg, #243055 0%, #0e1422 100%)",
      }}
      onClick={(e) => onOpenAction(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenAction(e.currentTarget);
        }
      }}
    >
      {imgSrc && (
        <>
          <img
            className="hj-card-img"
            src={imgSrc}
            alt={trip.title}
            draggable={false}
            loading="lazy"
            decoding="async"
            width={372}
            height={488}
          />
          <img
            className="hj-card-blur"
            src={imgSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            loading="lazy"
            decoding="async"
            width={372}
            height={488}
          />
        </>
      )}
      <div className="hj-card-shade" />
      <div className="hj-card-body">
        <div className="hj-card-head">
          <h3>{trip.title}</h3>
          <span className="hj-price">{priceLabel}</span>
        </div>
        {summaryText && <p>{summaryText}</p>}
        <div className="hj-chips">
          <span>{departureLabel}</span>
          <span>{daysLabel}</span>
        </div>
        <button
          type="button"
          className="hj-explore"
          aria-label={`Explore ${trip.title}`}
        >
          Explore
          <Arrow />
        </button>
      </div>
    </div>
  );
}
