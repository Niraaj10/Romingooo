import { Router } from "express";
import { ItineraryEditInput } from "@trips/shared";
import { optionalAuth, requireAuth } from "../../middleware/auth";
import { param } from "../../middleware/params";
import { validateBody } from "../../middleware/validate";
import { itinerariesService } from "./service";

export const itinerariesRouter: Router = Router();

// ---------- Public / Owner Itinerary Retrieval ----------
// Uses optionalAuth: public creator plans work without a token; private plans require owner's token.
itinerariesRouter.get("/itineraries/:id", optionalAuth, async (req, res) => {
  const itinerary = await itinerariesService.getForViewer(req.user?.id, param(req, "id"));
  res.json(itinerary);
});

// ---------- User Itinerary Customization ----------
itinerariesRouter.put("/itineraries/:id", requireAuth, validateBody(ItineraryEditInput), async (req, res) => {
  const updated = await itinerariesService.edit(req.user!.id, param(req, "id"), req.body);
  res.json(updated);
});