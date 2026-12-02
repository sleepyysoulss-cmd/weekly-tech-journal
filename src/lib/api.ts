import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";

type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export function ok(
  data: unknown,
  status = 200,
  meta?: Record<string, unknown>,
  headers?: Record<string, string>,
) {
  return NextResponse.json(meta ? { data, meta } : { data }, { status, headers });
}

export function fail(
  status: number,
  code: ErrorCode,
  message: string,
  details?: unknown,
  headers?: Record<string, string>,
) {
  return NextResponse.json(
    { error: { code, message, ...(details !== undefined ? { details } : {}) } },
    { status, headers },
  );
}

export function validationError(error: z.ZodError) {
  return fail(400, "VALIDATION_ERROR", "Invalid input", z.flattenError(error));
}

export function serverError(error: unknown) {
  console.error(error);
  return fail(500, "INTERNAL_ERROR", "Something went wrong");
}

/** Reads a JSON body, returning a ready-made 400 response when it is missing or malformed. */
export async function readJson(req: Request): Promise<{ body: unknown } | { error: Response }> {
  try {
    return { body: await req.json() };
  } catch {
    return { error: fail(400, "VALIDATION_ERROR", "Request body must be valid JSON") };
  }
}

/** Per-IP limiter. Returns a 429 response to send, or null when the request may proceed. */
export function limited(req: Request, bucket: string, limit: number, windowMs = 60_000) {
  const r = rateLimit(`${bucket}:${clientIp(req.headers)}`, limit, windowMs);
  if (r.ok) return null;
  return fail(429, "RATE_LIMITED", "Too many requests, please slow down", undefined, {
    "Retry-After": String(r.retryAfter),
  });
}

/** Cache header for public reads: edge-cached briefly, served stale while it refreshes. */
export const PUBLIC_CACHE = { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300" };
