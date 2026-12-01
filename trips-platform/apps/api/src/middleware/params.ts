import type { Request } from "express";
import { AppError } from "./errors";

/** Reads a single path parameter as a string, or responds 400 if it is missing. */
export function param(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(400, `Missing path parameter: ${name}`, "bad_request");
  }
  return value;
}
