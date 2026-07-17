import { NextResponse } from "next/server";
import { notFound, ok, parseBody, serverError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { clientKey, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { publicWishlistClaimSchema } from "@/lib/schemas";
import { claimPublicWishlistItem } from "@/lib/services";

// Unauthenticated by design (public wishlist claiming). Zod-validated and
// rate-limited with the same fixed-window approach as auth.
export async function POST(req: Request) {
  try {
    if (isRateLimited(clientKey(req, "wishlist-claim"), { windowMs: 60_000, max: 5 })) {
      return tooManyRequests();
    }
    const parsed = await parseBody(req, publicWishlistClaimSchema);
    if (parsed.response) return parsed.response;
    const result = await claimPublicWishlistItem(prisma, parsed.data);
    if (!result) return notFound();
    if (result === "taken") {
      return NextResponse.json(
        { success: false, data: null, error: "Already claimed" },
        { status: 409 },
      );
    }
    return ok({ claimed: true });
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}
