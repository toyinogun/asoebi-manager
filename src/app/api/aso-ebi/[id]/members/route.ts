import { prisma } from "@/lib/prisma";
import {
  notFound,
  ok,
  parseBody,
  requireUser,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";
import { addAsoEbiMember } from "@/lib/services";
import { asoEbiMemberCreateSchema } from "@/lib/schemas";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    if (!user) return unauthorized();
    const parsed = await parseBody(req, asoEbiMemberCreateSchema);
    if (parsed.response) return parsed.response;
    const { id } = await ctx.params;
    const member = await addAsoEbiMember(prisma, user.id, id, parsed.data);
    if (!member) return notFound();
    return ok(member, 201);
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}
