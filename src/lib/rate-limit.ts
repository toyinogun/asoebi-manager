import { NextResponse } from "next/server";

// Fixed-window in-memory rate limiter for the public (unauthenticated)
// endpoints — same approach as Better Auth's memory storage in src/lib/auth.ts.
// ponytail: in-memory per-process; swap for a shared store if ever multi-instance.
const hits = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(
  key: string,
  { windowMs, max }: { windowMs: number; max: number },
): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

export function clientKey(req: Request, route: string): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  return `${route}:${ip}`;
}

export function tooManyRequests() {
  return NextResponse.json(
    { success: false, data: null, error: "Too many requests" },
    { status: 429 },
  );
}
