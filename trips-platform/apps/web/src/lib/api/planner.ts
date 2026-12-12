import type {
    DayStop,
    GeneratedTripPlan,
    MatchingCreatorTrip,
    PlannerDay,
    PlannerRequest,
    PlanTierKey,
    PlanTierSummary,
    SavedItineraryDetail,
    TripVibe,
} from "@/components/planner/types";
import { apiRequest, ApiError } from "./client";
import type { UserSavedItinerary } from "@/components/profile/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RawRecord = Record<string, any>;

function classifyTier(style: string | null | undefined, index: number): PlanTierKey {
    const s = (style ?? "").toLowerCase();
    if (s.includes("budget") || s.includes("backpack") || s.includes("saver") || s.includes("economy")) {
        return "budget";
    }
    if (s.includes("comfort") || s.includes("luxury") || s.includes("premium") || s.includes("relaxed")) {
        return "comfort";
    }
    if (s.includes("balanc") || s.includes("standard") || s.includes("mid")) {
        return "balanced";
    }
    const mod = ((index % 3) + 3) % 3;
    if (mod === 0) return "budget";
    if (mod === 1) return "balanced";
    return "comfort";
}

function inferStopTag(stop: RawRecord): DayStop["tag"] {
    const text = `${stop.name ?? ""} ${stop.notes ?? ""} ${stop.place?.category ?? ""}`.toLowerCase();
    if (
        text.includes("hotel") ||
        text.includes("stay") ||
        text.includes("hostel") ||
        text.includes("check-in") ||
        text.includes("homestay") ||
        text.includes("resort")
    ) {
        return "Stay";
    }
    if (
        text.includes("drive") ||
        text.includes("bus") ||
        text.includes("train") ||
        text.includes("flight") ||
        text.includes("transfer") ||
        text.includes("cab")
    ) {
        return "Transit";
    }
    if (
        text.includes("cafe") ||
        text.includes("lunch") ||
        text.includes("dinner") ||
        text.includes("breakfast") ||
        text.includes("food") ||
        text.includes("restaurant") ||
        text.includes("thali")
    ) {
        return "Food";
    }
    return "Activity";
}

function mapStop(raw: RawRecord): DayStop {
    return {
        id: raw.id,
        time: raw.startTime ?? "Flexible",
        title: raw.name ?? "Stop",
        area: raw.place?.name ?? raw.name ?? "",
        detail: raw.notes ?? (raw.durationMin ? `Approx. ${raw.durationMin} mins` : "Curated stop"),
        costInr: Number(raw.costEstimateInr ?? 0),
        tag: inferStopTag(raw),
        verified: Boolean(raw.verified),
        durationMin: raw.durationMin ?? null,
    };
}

function mapUiRequestToBackendInput(req: PlannerRequest): {
    destination: string;
    days: number;
    budgetInr: number;
    groupType: "solo" | "friends" | "family";
    pace: "relaxed" | "balanced" | "packed";
    interests: string[];
} {
    const days = Math.max(1, Math.min(21, Math.round(req.days || 3)));
    const travelers = Math.max(1, Math.round(req.travelers || 1));

    // Estimate realistic total trip INR budget based on days, travelers, and preferred tier
    const perPersonPerDayInr =
        req.preferredTier === "budget"
            ? 3000
            : req.preferredTier === "comfort"
                ? 10000
                : 6000;
    const budgetInr = Math.min(
        5_000_000,
        Math.max(1000, Math.round(days * travelers * perPersonPerDayInr))
    );

    // Map traveler count to backend enum: "solo" | "friends" | "family"
    const groupType: "solo" | "friends" | "family" =
        travelers === 1 ? "solo" : travelers >= 4 ? "family" : "friends";

    // Map preferred tier / vibe to backend pace enum: "relaxed" | "balanced" | "packed"
    const pace: "relaxed" | "balanced" | "packed" =
        req.vibe === "Beaches & Slow" || req.preferredTier === "comfort"
            ? "relaxed"
            : req.vibe === "Adventure & Roadtrip"
                ? "packed"
                : "balanced";

    // Deduplicate tags without downlevelIteration issues
    const rawInterests = [
        req.vibe,
        ...(req.notes ? req.notes.split(/[,;\n]+/) : []),
    ]
        .map((s) => s.trim().slice(0, 40))
        .filter((s) => s.length >= 1);

    const interests = rawInterests
        .filter((item, idx) => rawInterests.indexOf(item) === idx)
        .slice(0, 8);

    return {
        destination: req.destination.trim().slice(0, 120),
        days,
        budgetInr,
        groupType,
        pace,
        interests,
    };
}

export function mapBackendPlannerRequestToPlan(
    rawReq: RawRecord,
    fallbackPrefs?: Partial<PlannerRequest>
): GeneratedTripPlan {
    const prefs = (rawReq.preferences ?? {}) as RawRecord;
    const destination = String(prefs.destination ?? fallbackPrefs?.destination ?? "India");
    const inferredFromGroupType =
        prefs.groupType === "solo"
            ? 1
            : prefs.groupType === "family"
                ? 4
                : prefs.groupType === "friends"
                    ? 2
                    : undefined;
    const travelers = Number(
        prefs.travelers ??
        prefs.groupSize ??
        inferredFromGroupType ??
        fallbackPrefs?.travelers ??
        2
    );
    const vibe = (
        prefs.vibe ??
        (Array.isArray(prefs.interests) ? prefs.interests[0] : undefined) ??
        fallbackPrefs?.vibe ??
        "Mountains & Treks"
    ) as TripVibe;
    const rawItineraries: RawRecord[] = Array.isArray(rawReq.itineraries) ? rawReq.itineraries : [];

    const byTier: Partial<Record<PlanTierKey, RawRecord>> = {};
    rawItineraries.forEach((itin, idx) => {
        const key = classifyTier(itin.style, idx);
        if (!byTier[key]) byTier[key] = itin;
    });

    // Ensure all 3 tier slots are populated even if fewer than 3 itineraries returned
    const primaryItin = byTier.balanced ?? byTier.budget ?? byTier.comfort ?? rawItineraries[0];
    const resolvedItins: Record<PlanTierKey, RawRecord> = {
        budget: byTier.budget ?? primaryItin ?? {},
        balanced: byTier.balanced ?? primaryItin ?? {},
        comfort: byTier.comfort ?? primaryItin ?? {},
    };

    const daysCount = Number(
        primaryItin?.daysCount ?? prefs.days ?? prefs.daysCount ?? fallbackPrefs?.days ?? 3
    );

    const buildTierSummary = (
        key: PlanTierKey,
        label: string,
        defaultTagline: string,
        stayStyle: string,
        transitStyle: string,
        recommended?: boolean
    ): PlanTierSummary => {
        const itin = resolvedItins[key];
        const min = Number(itin.totalCostMinInr ?? 0);
        const max = Number(itin.totalCostMaxInr ?? min);
        const computedFromStops = Array.isArray(itin.days)
            ? itin.days.reduce(
                (acc: number, d: RawRecord) =>
                    acc +
                    (Array.isArray(d.stops)
                        ? d.stops.reduce((sAcc: number, s: RawRecord) => sAcc + Number(s.costEstimateInr ?? 0), 0)
                        : 0),
                0
            )
            : 0;

        const totalPerPersonInr =
            min > 0 && max > 0 ? Math.round((min + max) / 2) : min || max || computedFromStops;

        return {
            key,
            itineraryId: itin.id,
            label,
            tagline: itin.summary ?? defaultTagline,
            stayStyle,
            transitStyle,
            totalPerPersonInr,
            recommended,
        };
    };

    const tiers: Record<PlanTierKey, PlanTierSummary> = {
        budget: buildTierSummary(
            "budget",
            "Budget",
            "Smart hostels, shared transit & authentic local spots",
            "Hostels & Homestays",
            "Shared / Public Transit"
        ),
        balanced: buildTierSummary(
            "balanced",
            "Balanced",
            "Boutique stays, comfortable transfers & curated highlights",
            "Boutique Stays",
            "Private Cab / Local",
            true
        ),
        comfort: buildTierSummary(
            "comfort",
            "Comfort",
            "Premium retreats, dedicated vehicle & unhurried pacing",
            "Premium Retreats",
            "Dedicated SUV"
        ),
    };

    const maxDays = Math.max(
        daysCount,
        ...Object.values(resolvedItins).map((it) => (Array.isArray(it.days) ? it.days.length : 0))
    );

    const days: PlannerDay[] = Array.from({ length: maxDays }, (_, idx) => {
        const dayNum = idx + 1;

        const buildVariant = (tierKey: PlanTierKey) => {
            const itin = resolvedItins[tierKey];
            const rawDay = Array.isArray(itin.days)
                ? itin.days.find((d: RawRecord) => Number(d.dayNumber) === dayNum) ?? itin.days[idx]
                : undefined;
            const stops: DayStop[] = Array.isArray(rawDay?.stops) ? rawDay.stops.map(mapStop) : [];
            const dayCostInr = stops.reduce((sum, s) => sum + s.costInr, 0);
            const stayStop = stops.find((s) => s.tag === "Stay");

            return {
                itineraryId: itin.id,
                stayName: stayStop?.title ?? `${destination} Stay (${tierKey})`,
                transitNote: rawDay?.notes ?? "Local transfers & walking circuit",
                dayCostInr,
                stops,
            };
        };

        const refDay =
            resolvedItins.balanced?.days?.[idx] ??
            resolvedItins.budget?.days?.[idx] ??
            resolvedItins.comfort?.days?.[idx];

        return {
            day: dayNum,
            headline: refDay?.title ?? `Day ${dayNum} in ${destination}`,
            variants: {
                budget: buildVariant("budget"),
                balanced: buildVariant("balanced"),
                comfort: buildVariant("comfort"),
            },
        };
    });

    return {
        id: String(primaryItin?.id ?? rawReq.id),
        requestId: String(rawReq.id),
        destination,
        region: "India",
        daysCount: days.length,
        travelers,
        vibe,
        summary:
            primaryItin?.summary ??
            `AI-generated ${days.length}-day itinerary for ${destination} across Budget, Balanced, and Comfort tiers.`,
        tiers,
        days,
        matchingTrips: Array.isArray(rawReq.matchingTrips)
            ? (rawReq.matchingTrips as MatchingCreatorTrip[])
            : [],
    };
}

export const plannerApi = {
    /**
     * 1. Enqueues job via POST /planner/generate (202 Accepted)
     * 2. Polls GET /planner/requests/:id until status === "DONE" or "FAILED"
     */
    async generateAndWait(
        req: PlannerRequest,
        onStatusChange?: (status: "QUEUED" | "RUNNING" | "DONE") => void
    ): Promise<GeneratedTripPlan> {
        const payload = mapUiRequestToBackendInput(req);

        const queued = await apiRequest<{ requestId: string; status: "QUEUED" }>(
            "/planner/generate",
            {
                method: "POST",
                body: payload,
            }
        );

        onStatusChange?.("QUEUED");

        const startedAt = Date.now();
        const timeoutMs = 90_000;
        const intervalMs = 1_500;

        while (Date.now() - startedAt < timeoutMs) {
            const current = await apiRequest<RawRecord>(
                `/planner/requests/${queued.requestId}`,
                { method: "GET" }
            );

            if (current.status === "RUNNING") {
                onStatusChange?.("RUNNING");
            }

            if (current.status === "DONE") {
                onStatusChange?.("DONE");
                return mapBackendPlannerRequestToPlan(current, req);
            }

            if (current.status === "FAILED") {
                throw new ApiError(
                    current.error || current.errorMessage || "AI itinerary generation failed.",
                    500,
                    "PLANNER_FAILED"
                );
            }

            await new Promise((r) => setTimeout(r, intervalMs));
        }

        throw new ApiError(
            "AI planner is taking longer than expected. Check your Planner History in a moment.",
            504,
            "PLANNER_TIMEOUT"
        );
    },

    /**
     * Loads the user's most recent DONE planner request so returning users
     * see their real generated itinerary instead of hardcoded sample data.
     */
    async getLatestCompletedPlan(): Promise<GeneratedTripPlan | null> {
        const history = await apiRequest<
            Array<{ id: string; status: string; createdAt: string; destination: string | null }>
        >("/planner/requests", { method: "GET" });

        const latestDone = history.find((item) => item.status === "DONE");
        if (!latestDone) return null;

        const fullReq = await apiRequest<RawRecord>(
            `/planner/requests/${latestDone.id}`,
            { method: "GET" }
        );
        return mapBackendPlannerRequestToPlan(fullReq);
    },

    /**
     * Persists a custom day-by-day mix via POST /planner/requests/:id/mix
     * and returns the newly created CUSTOM Itinerary record.
     */
    async saveMixedItinerary(payload: {
        plan: GeneratedTripPlan;
        dayTierMap: Record<number, PlanTierKey>;
        title?: string;
    }): Promise<RawRecord> {
        if (!payload.plan.requestId) {
            throw new ApiError("Generate a live AI plan before saving.", 400, "NO_REQUEST_ID");
        }

        const days = payload.plan.days.map((d) => {
            const chosenTier = payload.dayTierMap[d.day] ?? "balanced";
            const itineraryId =
                d.variants[chosenTier]?.itineraryId ??
                payload.plan.tiers[chosenTier]?.itineraryId ??
                payload.plan.id;

            return {
                itineraryId,
                dayNumber: d.day,
            };
        });

        return apiRequest<RawRecord>(
            `/planner/requests/${payload.plan.requestId}/mix`,
            {
                method: "POST",
                body: {
                    title:
                        payload.title ??
                        `${payload.plan.destination} (${payload.plan.daysCount}D Custom)`,
                    days,
                },
            }
        );
    },

    /**
 * Fetches the authenticated user's saved itineraries from PostgreSQL
 * and maps them into UserSavedItinerary cards for /profile.
 */
    async getMySavedItineraries(): Promise<UserSavedItinerary[]> {
        const rows = await apiRequest<RawRecord[]>("/itineraries", {
            method: "GET",
        });

        return (Array.isArray(rows) ? rows : []).map((row) => {
            const min = Number(row.totalCostMinInr ?? 0);
            const max = Number(row.totalCostMaxInr ?? min);
            const avgInr =
                min > 0 && max > 0 ? Math.round((min + max) / 2) : min || max;

            const styleRaw = String(row.style ?? row.source ?? "CUSTOM").toLowerCase();
            const tier: UserSavedItinerary["tier"] =
                styleRaw === "budget"
                    ? "Budget"
                    : styleRaw === "comfort"
                        ? "Comfort"
                        : styleRaw === "balanced"
                            ? "Balanced"
                            : ("Custom Mix" as UserSavedItinerary["tier"]);

            return {
                id: String(row.id),
                title: String(row.title ?? `${row.destination ?? "Trip"} Plan`),
                destination: String(row.destination ?? "India"),
                days: Number(row.daysCount ?? row.days?.length ?? 1),
                tier,
                estimatedCost:
                    avgInr > 0 ? `₹${avgInr.toLocaleString("en-IN")}` : "Custom",
                updatedAt: row.updatedAt || row.createdAt
                    ? new Date(row.updatedAt ?? row.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                    })
                    : "Recently",
                slug: String(row.slug ?? row.id),
            };
        });
    },

    /**
   * Permanently deletes a saved itinerary from PostgreSQL via DELETE /itineraries/:id.
   */
    async deleteSavedItinerary(id: string): Promise<void> {
        await apiRequest<void>(`/itineraries/${encodeURIComponent(id)}`, {
            method: "DELETE",
        });
    },

      /**
   * Fetches a single saved itinerary with full days and stops via GET /itineraries/:id.
   */
  async getSavedItineraryById(id: string): Promise<SavedItineraryDetail> {
    const raw = await apiRequest<RawRecord>(
      `/itineraries/${encodeURIComponent(id)}`,
      { method: "GET" }
    );

    return {
      id: String(raw.id),
      title: String(raw.title ?? `${raw.destination ?? "Trip"} Plan`),
      summary: raw.summary ?? null,
      destination: String(raw.destination ?? "India"),
      source: String(raw.source ?? "CUSTOM"),
      style: raw.style ?? null,
      daysCount: Number(raw.daysCount ?? raw.days?.length ?? 1),
      totalCostMinInr: raw.totalCostMinInr ?? null,
      totalCostMaxInr: raw.totalCostMaxInr ?? null,
      createdAt: raw.createdAt ?? new Date().toISOString(),
      days: Array.isArray(raw.days)
        ? raw.days.map((d: RawRecord) => ({
            id: String(d.id),
            dayNumber: Number(d.dayNumber),
            title: String(d.title ?? `Day ${d.dayNumber}`),
            notes: d.notes ?? null,
            stops: Array.isArray(d.stops)
              ? d.stops.map((s: RawRecord) => ({
                  id: String(s.id),
                  name: String(s.name),
                  startTime: s.startTime ?? null,
                  durationMin: s.durationMin ?? null,
                  costEstimateInr: s.costEstimateInr ?? null,
                  notes: s.notes ?? null,
                  verified: Boolean(s.verified),
                  lat: s.lat ?? null,
                  lng: s.lng ?? null,
                }))
              : [],
          }))
        : [],
    };
  },


};
