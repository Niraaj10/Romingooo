"use client";

import type { CSSProperties } from "react";

export interface BetaStatusPillProps {
  badge?: string;
  message?: string;
  className?: string;
  style?: CSSProperties;
}

const LIQUID_GLASS_CSS = `
.lg-beta-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px;
  border-radius: 9999px;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.14) 0%,
    rgba(20, 22, 28, 0.58) 45%,
    rgba(255, 255, 255, 0.08) 100%
  );
  backdrop-filter: blur(18px) saturate(180%);
  -webkit-backdrop-filter: blur(18px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.24);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.48),
    inset 0 -1px 2px rgba(255, 255, 255, 0.16),
    inset 0 0 22px rgba(255, 255, 255, 0.08),
    0 12px 34px rgba(0, 0, 0, 0.42);
  color: rgba(255, 255, 255, 0.94);
  overflow: hidden;
  white-space: nowrap;
}
.lg-beta-pill::before {
  content: "";
  position: absolute;
  inset: 1px;
  border-radius: 9999px;
  background: radial-gradient(
    ellipse 70% 50% at 22% 10%,
    rgba(255, 255, 255, 0.34),
    transparent 65%
  );
  pointer-events: none;
}
.lg-beta-pill::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: radial-gradient(
    ellipse 45% 55% at 88% 92%,
    rgba(255, 255, 255, 0.22),
    transparent 65%
  );
  pointer-events: none;
}
`;

export function BetaStatusPill({
  badge = "Beta",
  message = "This site is in beta. Expect a few bugs while we ship",
  className,
  style,
}: BetaStatusPillProps) {
  return (
    <div
      className={
        "pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4" +
        (className ? " " + className : "")
      }
      style={style}
    >
      <style>{LIQUID_GLASS_CSS}</style>
      <div
        className="lg-beta-pill pointer-events-auto"
        role="status"
        aria-live="polite"
      >
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2f6bff] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2f6bff]" />
        </span>

        <span className="relative z-10 rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-white ring-1 ring-white/25">
          {badge}
        </span>

        <span className="relative z-10 text-[12.5px] font-medium tracking-[-0.01em] text-white/95 sm:text-[13px]">
          {message}
        </span>
      </div>
    </div>
  );
}

export default BetaStatusPill;
