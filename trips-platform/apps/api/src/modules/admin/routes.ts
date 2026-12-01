import { Router } from "express";
import { z } from "zod";
import { ReviewInput } from "@trips/shared";
import { requireAuth, requireRole } from "../../middleware/auth";
import { param } from "../../middleware/params";
import { validateBody, validateQuery } from "../../middleware/validate";
import { adminService } from "./service";

export const adminRouter: Router = Router();

// All routes under /admin require an authenticated user with the ADMIN role
adminRouter.use("/admin", requireAuth, requireRole("ADMIN"));

// ---------- Query & Body Schemas ----------
const paginationFields = {
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().trim().min(1).max(100).optional(),
};

const CreatorsQuery = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).default("PENDING"),
  ...paginationFields,
});

const TripsQuery = z.object({
  status: z.enum(["DRAFT", "PENDING_REVIEW", "PUBLISHED", "SOLD_OUT", "CLOSED"]).default("PENDING_REVIEW"),
  ...paginationFields,
});

const PageQuery = z.object(paginationFields);

// Allows an empty/omitted request body on approve/reject/suspend endpoints in Postman
const OptionalReviewBody = z.preprocess((val) => val ?? {}, ReviewInput);

// ---------- Creator Moderation ----------
adminRouter.get("/admin/creators", validateQuery(CreatorsQuery), async (_req, res) => {
  const { status, ...page } = res.locals.query as z.infer<typeof CreatorsQuery>;
  const result = await adminService.listCreators(status, page);
  res.json(result);
});

adminRouter.post("/admin/creators/:id/approve", validateBody(OptionalReviewBody), async (req, res) => {
  const profile = await adminService.reviewCreator(req.user!.id, param(req, "id"), "approve", req.body.note);
  res.json(profile);
});

adminRouter.post("/admin/creators/:id/reject", validateBody(OptionalReviewBody), async (req, res) => {
  const profile = await adminService.reviewCreator(req.user!.id, param(req, "id"), "reject", req.body.note);
  res.json(profile);
});

// ---------- Trip Moderation ----------
adminRouter.get("/admin/trips", validateQuery(TripsQuery), async (_req, res) => {
  const { status, ...page } = res.locals.query as z.infer<typeof TripsQuery>;
  const result = await adminService.listTrips(status, page);
  res.json(result);
});

adminRouter.post("/admin/trips/:id/approve", validateBody(OptionalReviewBody), async (req, res) => {
  const trip = await adminService.reviewTrip(req.user!.id, param(req, "id"), "approve", req.body.note);
  res.json(trip);
});

adminRouter.post("/admin/trips/:id/reject", validateBody(OptionalReviewBody), async (req, res) => {
  const trip = await adminService.reviewTrip(req.user!.id, param(req, "id"), "reject", req.body.note);
  res.json(trip);
});

adminRouter.post("/admin/trips/:id/suspend", validateBody(OptionalReviewBody), async (req, res) => {
  const trip = await adminService.suspendTrip(req.user!.id, param(req, "id"), req.body.note);
  res.json(trip);
});

// ---------- User Moderation ----------
adminRouter.post("/admin/users/:id/suspend", async (req, res) => {
  await adminService.setUserStatus(req.user!.id, param(req, "id"), "SUSPENDED");
  res.status(204).end();
});

adminRouter.post("/admin/users/:id/restore", async (req, res) => {
  await adminService.setUserStatus(req.user!.id, param(req, "id"), "ACTIVE");
  res.status(204).end();
});

// ---------- Audit Log ----------
adminRouter.get("/admin/audit-log", validateQuery(PageQuery), async (_req, res) => {
  const page = res.locals.query as z.infer<typeof PageQuery>;
  const result = await adminService.auditLog(page);
  res.json(result);
});