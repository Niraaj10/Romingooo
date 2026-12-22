import { Router } from "express";
import { CreatorApplicationInput } from "@trips/shared";
import { requireAuth, requireVerifiedEmail } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rateLimit";
import { validateBody } from "../../middleware/validate";
import { creatorsService } from "./service";

export const creatorsRouter: Router = Router();

// ---------- Creator Onboarding ----------
creatorsRouter.post(
  "/creators/apply",
  requireAuth,
  requireVerifiedEmail,
  rateLimit({
    name: "creator-apply",
    limit: 5,
    windowSec: 3600,
    key: (req) => req.user?.id ?? req.ip ?? "unknown",
  }),
  validateBody(CreatorApplicationInput),
  async (req, res) => {
    const profile = await creatorsService.apply(req.user!.id, req.body);
    res.status(201).json(profile);
  },
);

creatorsRouter.get("/creators/me", requireAuth, async (req, res) => {
  const result = await creatorsService.getMine(req.user!.id);
  res.json(result);
});

creatorsRouter.get("/creators", requireAuth, async (req, res) => {
  const result = await creatorsService.listPublic();
  res.json(result);
});