import { z } from "zod";

/** Only plain http(s) links: blocks javascript:, data:, file: and friends. */
const httpUrl = z
  .url()
  .max(2000)
  .refine((u) => {
    try {
      const { protocol } = new URL(u);
      return protocol === "https:" || protocol === "http:";
    } catch {
      return false;
    }
  }, "URL must start with http:// or https://");

const isBlobUrl = (u: string) => {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
};

/** Trimmed optional text. Empty strings become null so the DB never stores "". */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const optionalUrl = httpUrl
  .or(z.literal("").transform(() => null))
  .nullable()
  .optional();

export const createEntrySchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().min(1).max(50000),
  subtitle: optionalText(300),
  category: optionalText(50),
  author: optionalText(100),
  authorRole: optionalText(100),
  authorAvatar: optionalUrl,
  imageUrl: z
    .url()
    .max(2000)
    .refine(isBlobUrl, "imageUrl must be a Vercel Blob URL")
    .or(z.literal("").transform(() => null))
    .nullable()
    .optional(),
  takeaways: z.array(z.string().trim().min(1).max(500)).max(10).optional(),
  sources: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        url: httpUrl,
        outlet: optionalText(100),
      }),
    )
    .max(20)
    .optional(),
  rank: z.number().int().min(0).max(100000).nullable().optional(),
});

export const updateEntrySchema = createEntrySchema
  .partial()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one field is required",
  });

export const idSchema = z.uuid();

export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  /** Exact category match. */
  category: z.string().trim().min(1).max(50).optional(),
  /** Case-insensitive search in title, subtitle and author. */
  q: z.string().trim().min(1).max(100).optional(),
  sort: z.enum(["newest", "oldest", "rank"]).default("newest"),
  /** "summary" leaves out `content` and `sources` to keep list payloads small. */
  view: z.enum(["full", "summary"]).default("full"),
});

export type CreateEntryInput = z.infer<typeof createEntrySchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
