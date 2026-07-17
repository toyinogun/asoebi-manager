import {
  notFound,
  ok,
  requireUser,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { deletePhoto } from "@/lib/services";
import { removeUpload } from "@/lib/uploads";

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const photo = await deletePhoto(prisma, user.id, id);
    if (!photo) return notFound();
    await removeUpload(photo.filename);
    return ok({ deleted: true });
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}
