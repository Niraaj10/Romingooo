import type { ItineraryStyle, PlannerInput } from "@trips/shared";

const STYLE_RULES: Record<ItineraryStyle, string> = {
  budget:
    "Budget plan. Prefer hostels, homestays, shared or public transport, street food and free or cheap sights. Aim for a total at 60% to 85% of the traveller's budget.",
  balanced:
    "Balanced plan. Mix of well-reviewed mid-range stays, a mix of public and private transport, and a good balance of famous and local experiences. Aim for a total at 80% to 100% of the budget.",
  comfort:
    "Comfort plan. Prefer comfortable stays, private or reliable transport, fewer but better activities and some lesser-known highlights. Aim for a total at 100% to 120% of the budget.",
};

/** The prompt sent to the model. Output must be a single JSON object, validated afterwards. */
export function buildPrompt(input: PlannerInput, style: ItineraryStyle): string {
  return `You are a careful travel planner for trips in India. Plan a trip and answer with ONE JSON object only (no markdown, no commentary).

Traveller request:
- Destination: ${input.destination}
- Number of days: ${input.days}
- Total budget for the whole trip (INR): ${input.budgetInr}
- Group: ${input.groupType}
- Pace: ${input.pace}
- Interests: ${input.interests.length ? input.interests.join(", ") : "none given"}

Style: ${style}. ${STYLE_RULES[style]}

JSON shape:
{
  "style": "${style}",
  "title": string,
  "summary": string (at most 500 characters),
  "days": [
    { "dayNumber": 1, "title": string,
      "stops": [ { "name": string, "lat": number (optional), "lng": number (optional),
                   "startTime": "HH:MM" (optional), "durationMin": integer 5-1440,
                   "costEstimateInr": integer >= 0, "notes": string (optional, short) } ] }
  ],
  "totalCostMinInr": integer,
  "totalCostMaxInr": integer
}

Rules:
- Exactly ${input.days} days, numbered from 1, each with 2 to 6 stops.
- Use only real, well-known places in or near ${input.destination}. Never invent places. If unsure, choose a more famous place.
- Costs are rough estimates in whole rupees. Do not claim exact prices. totalCostMinInr must not exceed totalCostMaxInr.
- Respect the pace: ${input.pace === "relaxed" ? "few stops, long breaks" : input.pace === "packed" ? "many stops, efficient routing" : "a steady mix"}.
- For treks or high-altitude places, add a short safety note (altitude, season, permits or a local guide).
- Keep nearby stops on the same day to reduce travel time.`;
}
