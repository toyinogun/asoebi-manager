import { notFound, ok, parseBody, serverError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { clientKey, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { publicRsvpSchema } from "@/lib/schemas";
import { submitPublicRsvp } from "@/lib/services";

// Unauthenticated by design (public wedding site RSVP). Zod-validated and
// rate-limited with the same fixed-window approach as auth.
export async function POST(req: Request) {
  try {
    if (isRateLimited(clientKey(req, "public-rsvp"), { windowMs: 60_000, max: 5 })) {
      return tooManyRequests();
    }
    const parsed = await parseBody(req, publicRsvpSchema);
    if (parsed.response) return parsed.response;
    const updated = await submitPublicRsvp(prisma, parsed.data);
    if (!updated) return notFound();
    return ok({ rsvpStatus: updated.rsvpStatus });
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}
