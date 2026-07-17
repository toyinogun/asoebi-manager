import {
  badRequest,
  ok,
  parseBody,
  requireUser,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { weddingProfileUpsertSchema } from "@/lib/schemas";
import { getWeddingProfile, upsertWeddingProfile } from "@/lib/services";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return unauthorized();
    return ok(await getWeddingProfile(prisma, user.id));
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}

export async function PUT(req: Request) {
  try {
    const user = await requireUser();
    if (!user) return unauthorized();
    const parsed = await parseBody(req, weddingProfileUpsertSchema);
    if (parsed.response) return parsed.response;
    const profile = await upsertWeddingProfile(prisma, user.id, parsed.data);
    if (!profile) {
      return badRequest({ slug: ["This address is already taken"] });
    }
    return ok(profile);
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}
