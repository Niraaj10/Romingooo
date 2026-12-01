import { Router } from "express";
import { z } from "zod";
import {
  CreateTripInput,
  ListTripsQuery,
  MediaRegisterInput,
  TripEventInput,
  TripItineraryInput,
  UpdateSlotsInput,
  UpdateTripInput,
} from "@trips/shared";
import { requireAuth, requireRole } from "../../middleware/auth";
import { param } from "../../middleware/params";
import { rateLimit } from "../../middleware/rateLimit";
import { validateBody, validateQuery } from "../../middleware/validate";
import { tripsService } from "./service";

export const tripsRouter: Router = Router();

const StatsQuery = z.object({
  days: z.coerce.number().int().min(1).max(90).default(30),
});

// ---------- Public Trip Discovery ----------
tripsRouter.get("/trips", validateQuery(ListTripsQuery), async (_req, res) => {
  const result = await tripsService.listPublic(res.locals.query as ListTripsQuery);
  res.json(result);
});

tripsRouter.get("/trips/:slug", async (req, res) => {
  const trip = await tripsService.getPublic(param(req, "slug"));
  res.json(trip);
});

// Page views and WhatsApp button clicks (FR-WA-7). Limited per IP to blunt abuse.
tripsRouter.post(
  "/trips/:id/events",
  rateLimit({ name: "trip-events", limit: 120, windowSec: 60 }),
  validateBody(TripEventInput),
  async (req, res) => {
    await tripsService.recordEvent(param(req, "id"), req.body.type);
    res.status(204).end();
  },
);

// ---------- Creator Trip Management ----------
const creatorOnly = [requireAuth, requireRole("CREATOR")];

tripsRouter.get("/creator/trips", ...creatorOnly, async (req, res) => {
  const trips = await tripsService.listMine(req.user!.id);
  res.json(trips);
});

tripsRouter.post("/trips", ...creatorOnly, validateBody(CreateTripInput), async (req, res) => {
  const trip = await tripsService.create(req.user!.id, req.body);
  res.status(201).json(trip);
});

tripsRouter.get("/creator/trips/:id", ...creatorOnly, async (req, res) => {
  const trip = await tripsService.getOwned(req.user!.id, param(req, "id"));
  res.json(trip);
});

tripsRouter.get("/creator/trips/:id/stats", ...creatorOnly, validateQuery(StatsQuery), async (req, res) => {
  const { days } = res.locals.query as z.infer<typeof StatsQuery>;
  const result = await tripsService.stats(req.user!.id, param(req, "id"), days);
  res.json(result);
});

tripsRouter.put("/trips/:id", ...creatorOnly, validateBody(UpdateTripInput), async (req, res) => {
  const trip = await tripsService.update(req.user!.id, param(req, "id"), req.body);
  res.json(trip);
});

tripsRouter.put("/trips/:id/itinerary", ...creatorOnly, validateBody(TripItineraryInput), async (req, res) => {
  const itinerary = await tripsService.setItinerary(req.user!.id, param(req, "id"), req.body);
  res.json(itinerary);
});

tripsRouter.post("/trips/:id/submit", ...creatorOnly, async (req, res) => {
  const trip = await tripsService.submit(req.user!.id, param(req, "id"));
  res.json(trip);
});

tripsRouter.patch("/trips/:id/slots", ...creatorOnly, validateBody(UpdateSlotsInput), async (req, res) => {
  const trip = await tripsService.updateSlots(req.user!.id, param(req, "id"), req.body.slotsLeft);
  res.json(trip);
});

tripsRouter.post("/trips/:id/close", ...creatorOnly, async (req, res) => {
  const trip = await tripsService.close(req.user!.id, param(req, "id"));
  res.json(trip);
});

tripsRouter.post("/trips/:id/duplicate", ...creatorOnly, async (req, res) => {
  const trip = await tripsService.duplicate(req.user!.id, param(req, "id"));
  res.status(201).json(trip);
});

tripsRouter.post("/trips/:id/media", ...creatorOnly, validateBody(MediaRegisterInput), async (req, res) => {
  const media = await tripsService.addMedia(req.user!.id, param(req, "id"), req.body);
  res.status(201).json(media);
});

tripsRouter.delete("/trips/:id/media/:mediaId", ...creatorOnly, async (req, res) => {
  await tripsService.removeMedia(req.user!.id, param(req, "id"), param(req, "mediaId"));
  res.status(204).end();
});