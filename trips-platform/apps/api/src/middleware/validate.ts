import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";

/** Parses the request body with a Zod schema and replaces req.body with the typed result. */
export function validateBody(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
}

/** Parses the query string. The typed result is available as res.locals.query. */
export function validateQuery(schema: ZodTypeAny): RequestHandler {
  return (req, res, next) => {
    res.locals.query = schema.parse(req.query);
    next();
  };
}
