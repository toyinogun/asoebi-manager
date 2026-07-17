import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Locally stored uploads live in one controlled directory. Filenames are
// generated server-side (never taken from the client), and every path is
// resolved and checked against this root before any file IO (no traversal).
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// Reject filenames with path separators, traversal sequences or control chars
// outright rather than silently rewriting a hostile name.
export function isSafeOriginalName(name: string): boolean {
  if (!name || name.length > 255) return false;
  if (name.includes("/") || name.includes("\\") || name.includes("..")) return false;
  if (name.includes("\0")) return false;
  return true;
}

// Magic-byte sniff so a renamed .exe with an image/* content type is rejected.
export function looksLikeImage(bytes: Uint8Array, mimeType: string): boolean {
  const startsWith = (sig: number[], offset = 0) =>
    sig.every((b, i) => bytes[offset + i] === b);
  switch (mimeType) {
    case "image/jpeg":
      return startsWith([0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWith([0x89, 0x50, 0x4e, 0x47]);
    case "image/gif":
      return startsWith([0x47, 0x49, 0x46, 0x38]);
    case "image/webp":
      return startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8);
    default:
      return false;
  }
}

export function resolveUploadPath(filename: string): string | null {
  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;
  return resolved;
}

export async function saveUpload(filename: string, bytes: Uint8Array): Promise<boolean> {
  const target = resolveUploadPath(filename);
  if (!target) return false;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(target, bytes);
  return true;
}

export async function removeUpload(filename: string): Promise<void> {
  const target = resolveUploadPath(filename);
  if (!target) return;
  await unlink(target).catch(() => {});
}
