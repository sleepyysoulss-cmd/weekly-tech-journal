import { put } from "@vercel/blob";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // Vercel functions reject bodies over ~4.5MB

type Sniffed = { mime: string; ext: string };

/** Identify an image by its first bytes. The client-supplied MIME type is never trusted. */
function sniff(b: Uint8Array): Sniffed | null {
  const at = (i: number, ...bytes: number[]) => bytes.every((v, k) => b[i + k] === v);
  if (at(0, 0xff, 0xd8, 0xff)) return { mime: "image/jpeg", ext: "jpg" };
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { mime: "image/png", ext: "png" };
  if (at(0, 0x47, 0x49, 0x46, 0x38) && (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61)
    return { mime: "image/gif", ext: "gif" };
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return { mime: "image/webp", ext: "webp" };
  return null;
}

export type UploadResult = { ok: true; url: string } | { ok: false; message: string };

export async function storeCoverImage(file: unknown): Promise<UploadResult> {
  if (!(file instanceof File)) return { ok: false, message: "Form field 'file' is required" };
  if (file.size === 0) return { ok: false, message: "The file is empty" };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, message: "Image must be 4MB or smaller" };

  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const kind = sniff(head);
  if (!kind) return { ok: false, message: "Only jpeg, png, webp or gif images are allowed" };

  const blob = await put(`covers/${crypto.randomUUID()}.${kind.ext}`, file, {
    access: "public",
    contentType: kind.mime,
  });
  return { ok: true, url: blob.url };
}
