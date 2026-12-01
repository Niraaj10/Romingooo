import { Router } from "express";
import { GuideCreateInput, GuideUpdateInput } from "@trips/shared";
import { requireAuth } from "../../middleware/auth";
import { param } from "../../middleware/params";
import { validateBody } from "../../middleware/validate";
import { guidesService } from "./service";

export const guidesRouter: Router = Router();

// ---------- Public Shared Guide ----------
// Must stay registered before "/guides/:id" so "shared" is not captured as an :id parameter.
guidesRouter.get("/guides/shared/:token", async (req, res) => {
  const shared = await guidesService.getShared(param(req, "token"));
  res.json(shared);
});

// ---------- Authenticated Guide Management ----------
guidesRouter.post("/guides", requireAuth, validateBody(GuideCreateInput), async (req, res) => {
  const { guide, created } = await guidesService.create(req.user!.id, req.body);
  res.status(created ? 201 : 200).json(guide);
});

guidesRouter.get("/guides", requireAuth, async (req, res) => {
  const guides = await guidesService.list(req.user!.id);
  res.json(guides);
});

guidesRouter.get("/guides/:id", requireAuth, async (req, res) => {
  const guide = await guidesService.get(req.user!.id, param(req, "id"));
  res.json(guide);
});

guidesRouter.patch("/guides/:id", requireAuth, validateBody(GuideUpdateInput), async (req, res) => {
  const guide = await guidesService.update(req.user!.id, param(req, "id"), req.body);
  res.json(guide);
});

guidesRouter.delete("/guides/:id", requireAuth, async (req, res) => {
  await guidesService.remove(req.user!.id, param(req, "id"));
  res.status(204).end();
});