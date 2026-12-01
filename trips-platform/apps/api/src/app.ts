import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { errorHandler, notFoundHandler } from "./middleware/errors";
import { adminRouter } from "./modules/admin/routes";
import { authRouter } from "./modules/auth/routes";
import { creatorsRouter } from "./modules/creators/routes";
import { guidesRouter } from "./modules/guides/routes";
import { healthRouter } from "./modules/health/routes";
import { itinerariesRouter } from "./modules/itineraries/routes";
import { mediaRouter } from "./modules/media/routes";
import { plannerRouter } from "./modules/planner/routes";
import { tripsRouter } from "./modules/trips/routes";
import { usersRouter } from "./modules/users/routes";

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // so req.ip is the real client behind a proxy
  app.use(helmet());
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(express.json({ limit: "100kb" }));
  app.use(pinoHttp({ logger }));

  app.use(healthRouter);
  app.use(authRouter);
  app.use(usersRouter);
  app.use(creatorsRouter);
  app.use(tripsRouter);
  app.use(mediaRouter);
  app.use(itinerariesRouter);
  app.use(plannerRouter);
  app.use(guidesRouter);
  app.use(adminRouter);
  // Release 2 adds: bookings, payments, groups.

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
