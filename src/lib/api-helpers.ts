import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { auth } from "./auth";

// All error responses are generic envelopes: no stack traces, no internals.
export function unauthorized() {
  return NextResponse.json(
    { success: false, data: null, error: "Unauthorized" },
    { status: 401 },
  );
}

export function notFound() {
  return NextResponse.json(
    { success: false, data: null, error: "Not found" },
    { status: 404 },
  );
}

export function badRequest(fieldErrors?: Record<string, string[]>) {
  return NextResponse.json(
    { success: false, data: null, error: "Invalid request", fieldErrors },
    { status: 400 },
  );
}

export function serverError() {
  return NextResponse.json(
    { success: false, data: null, error: "Something went wrong" },
    { status: 500 },
  );
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ success: true, data, error: null }, { status });
}

// Returns the authenticated user or null. Every route handler must call this
// and return unauthorized() on null — the proxy only guards pages.
export async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

// Parses and validates a JSON body. Returns { data } or { response } (a 400).
export async function parseBody<T>(
  req: Request,
  schema: ZodType<T>,
): Promise<{ data: T; response?: never } | { data?: never; response: NextResponse }> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return { response: badRequest() };
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    return { response: badRequest(z_fieldErrors(result.error)) };
  }
  return { data: result.data };
}

function z_fieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }) {
  const fields: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_root";
    (fields[key] ??= []).push(issue.message);
  }
  return fields;
}
