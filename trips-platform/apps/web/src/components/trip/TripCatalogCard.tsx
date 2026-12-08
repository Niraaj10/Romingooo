"use client";

import { DEFAULT_ASSET_BASE } from "./data";
import type { CreatorExpedition } from "./types";

export function TripCatalogCard({
  trip,
  assetBase = DEFAULT_ASSET_BASE,
}: {
  trip: CreatorExpedition;
  assetBase?: string;
}) {
  return (
    <a
      href={`/trips/${trip.slug}`}
      className="group flex flex-col justify-between overflow-hidden rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-3 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1 hover:shadow-[0_28px_60px_-26px_rgba(15,20,40,0.35)]"
    >
      {/* Top Visual Card */}
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#1b2236]">
          <img
            src={`${assetBase}${trip.image}`}
            alt={trip.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
          />

          {/* Top Pills */}
          <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
            <span className="rounded-full bg-white/90 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#0f141c] backdrop-blur-md">
              {trip.category}
            </span>
            <span className="rounded-full bg-[#0e1422]/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md ring-1 ring-white/15">
              {trip.spotsLeft} spots left
            </span>
          </div>

          {/* Bottom Date & Duration */}
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[12px] font-medium text-white">
            <span>{trip.region}</span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 backdrop-blur-md">
              {trip.days} Days · {trip.nextDeparture}
            </span>
          </div>
        </div>

        {/* Body Copy */}
        <div className="px-2.5 pt-4">
          <h3 className="text-[20px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#0f141c] dark:text-[#eef0f4] group-hover:text-[#2f6bff] transition-colors">
            {trip.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-[13.5px] leading-[1.48] text-[#8b919b]">
            {trip.summary}
          </p>
        </div>
      </div>

      {/* Footer Creator & Price */}
      <div className="mt-5 px-2.5 pb-2">
        <div className="flex items-center justify-between border-t border-[#e7e8eb] dark:border-[#222836] pt-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0e1422] text-[11px] font-semibold text-white">
              {trip.creator.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div>
              <div className="text-[12.5px] font-semibold text-[#0f141c] dark:text-[#eef0f4]">
                {trip.creator.name}
              </div>
              <div className="text-[11px] text-[#8b919b]">
                {trip.creator.handle}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[17px] font-semibold tracking-[-0.02em] text-[#0f141c] dark:text-[#eef0f4]">
              ₹{trip.priceInr.toLocaleString("en-IN")}
            </div>
            <div className="text-[10.5px] font-medium text-[#2f6bff]">
              0% platform fee
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}