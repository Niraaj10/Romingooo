import { Router } from "express";
import { MixInput, PlannerInput } from "@trips/shared";
import { env } from "../../config/env";
import { requireAuth, requireVerifiedEmail } from "../../middleware/auth";
import { param } from "../../middleware/params";
import { rateLimit } from "../../middleware/rateLimit";
import { validateBody } from "../../middleware/validate";
import { plannerService } from "./service";

export const plannerRouter: Router = Router();

// ---------- AI Itinerary Generation ----------
// Rate-limited per user per 24 hours before enqueueing LLM/maps worker jobs.
plannerRouter.post(
  "/planner/generate",
  requireAuth,
  requireVerifiedEmail,
  rateLimit({
    name: "planner",
    limit: env.PLANNER_REQUESTS_PER_DAY,
    windowSec: 24 * 60 * 60,
    key: (req) => req.user?.id ?? req.ip ?? "unknown",
  }),
  validateBody(PlannerInput),
  async (req, res) => {
    const queued = await plannerService.createRequest(req.user!.id, req.body);
    res.status(202).json(queued);
  },
);

// ---------- Planner History, Polling & Mixing ----------
plannerRouter.get("/planner/requests", requireAuth, async (req, res) => {
  const requests = await plannerService.listMine(req.user!.id);
  res.json(requests);
});

plannerRouter.get("/planner/requests/:id", requireAuth, async (req, res) => {
  const request = await plannerService.getRequest(req.user!.id, param(req, "id"));
  res.json(request);
});

plannerRouter.post("/planner/requests/:id/mix", requireAuth, validateBody(MixInput), async (req, res) => {
  const mixed = await plannerService.mix(req.user!.id, param(req, "id"), req.body);
  res.status(201).json(mixed);
});