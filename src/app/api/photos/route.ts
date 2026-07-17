import { randomUUID } from "node:crypto";
import {
  badRequest,
  notFound,
  ok,
  requireUser,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { createPhoto, listPhotos } from "@/lib/services";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  isSafeOriginalName,
  looksLikeImage,
  saveUpload,
} from "@/lib/uploads";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return unauthorized();
    return ok(await listPhotos(prisma, user.id));
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}

// Multipart upload: session check → strict file validation (size, filename,
// MIME allowlist, magic bytes) → server-generated filename → owned-album check.
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!user) return unauthorized();

    const form = await req.formData().catch(() => null);
    if (!form) return badRequest();
    const file = form.get("file");
    const albumId = form.get("albumId");
    const caption = form.get("caption");
    if (!(file instanceof File)) return badRequest({ file: ["A file is required"] });
    if (albumId !== null && typeof albumId !== "string") return badRequest();
    if (caption !== null && typeof caption !== "string") return badRequest();
    if (typeof caption === "string" && caption.length > 500) return badRequest();

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return badRequest({ file: ["Images must be between 1 byte and 5 MB"] });
    }
    if (!isSafeOriginalName(file.name)) {
      return badRequest({ file: ["Invalid file name"] });
    }
    const ext = ALLOWED_IMAGE_TYPES[file.type];
    if (!ext) {
      return badRequest({ file: ["Only JPEG, PNG, WebP or GIF images are allowed"] });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!looksLikeImage(bytes, file.type)) {
      return badRequest({ file: ["File content is not a valid image"] });
    }

    const filename = `${randomUUID()}.${ext}`;
    const photo = await createPhoto(prisma, user.id, {
      albumId: albumId || null,
      filename,
      originalName: file.name,
      mimeType: file.type,
      caption: caption || null,
    });
    if (!photo) return notFound();
    if (!(await saveUpload(filename, bytes))) {
      await prisma.photo.delete({ where: { id: photo.id } });
      return serverError();
    }
    return ok(photo, 201);
  } catch (error) {
    console.error("[api]", error);
    return serverError();
  }
}
