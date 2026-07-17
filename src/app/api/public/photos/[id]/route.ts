import { open } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import { notFound, serverError } from "@/lib/api-helpers";
import { resolveUploadPath } from "@/lib/uploads";

// Public image serving for the wedding site gallery. Lookup is by unguessable
// cuid only — the filename comes from the DB (server-generated), never from
// the request, and is still resolved against the controlled upload dir.
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await ctx.params;
    const photo = await prisma.photo.findUnique({ where: { id } });
    if (!photo) return notFound();
    const filePath = resolveUploadPath(photo.filename);
    if (!filePath) return notFound();
    let file;
    try {
      file = await open(filePath);
    } catch {
      return notFound();
    }
    return new Response(file.readableWebStream() as ReadableStream, {
      headers: {
        "Content-Type": photo.mimeType,
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}
