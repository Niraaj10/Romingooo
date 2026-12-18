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
  onOpen,
}: {
  trip: CreatorExpedition & {
    pricePerSlotInr?: number;
    media?: { url: string }[];
  };
  assetBase: string;
  hidden?: boolean;
  onOpen: (el: HTMLElement) => void;
}) {
  const rawImg = trip.image || trip.media?.[0]?.url || "";
  const imgSrc = resolveImageUrl(rawImg, assetBase);
  console.log(trip)

  const rawPrice = trip.priceInr ?? trip.pricePerSlotInr ?? 0;
  const priceLabel = `₹${Number(rawPrice).toLocaleString("en-IN")}`;
  const daysLabel = trip.days ? `${trip.days} Days` : "Upcoming";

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
      onClick={(e) => onOpen(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(e.currentTarget);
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
        <p>{trip.summary}</p>
        <div className="hj-chips">
          <span>{trip.nextDeparture}</span>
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
