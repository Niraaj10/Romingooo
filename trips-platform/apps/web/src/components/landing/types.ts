import type { CSSProperties } from "react";

export type FeaturedTrip = {
  id: string;
  slug: string;
  imageKey: string;
  name: string;
  price: string;
  days: string;
  start: string;
  blurb: string;
  season: string;
  peak: string;
  group: string;
  plan: string[];
};

export type NavLinkItem = {
  id: string;
  label: string;
  badge?: string;
};

export type StatItem = {
  value: string;
  label: string;
};

export type BarItem = {
  label: string;
  value: number;
  dots: number;
};

export type SheetRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type RomingoooLandingProps = {
  /** Height of the hero. A definite length, never a percentage. */
  height?: string;
  /** Support or creator onboarding email in the footer. */
  email?: string;
  /** Brand name in the nav and footer. */
  brand?: string;
  /** Base URL for the .webp visual assets. */
  assetBase?: string;
  /** Route for the primary AI Planner CTA. */
  plannerHref?: string;
  /** Route for the public Trips discovery catalog. */
  tripsHref?: string;
  /** Route for authentication / sign in. */
  loginHref?: string;
  /** Route for creator onboarding. */
  creatorHref?: string;
  tours?: FeaturedTrip[];
  className?: string;
  style?: CSSProperties;
};