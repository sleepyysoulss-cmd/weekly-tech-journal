import { insertEntry, listEntries } from "@/lib/entries";
import { createEntrySchema, listQuerySchema } from "@/lib/validation";
import { ok, readJson, serverError, validationError, limited, PUBLIC_CACHE } from "@/lib/api";
import { requireWriteToken } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const query = Object.fromEntries(new URL(req.url).searchParams);
    const parsed = listQuerySchema.safeParse(query);
    if (!parsed.success) return validationError(parsed.error);

    const { rows, total } = await listEntries(parsed.data);
    const { limit, offset, category, q, sort, view } = parsed.data;
    return ok(
      rows,
      200,
      { limit, offset, total, hasMore: offset + rows.length < total, category, q, sort, view },
      PUBLIC_CACHE,
    );
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const tooMany = limited(req, "entries:write", 30);
    if (tooMany) return tooMany;
    const denied = requireWriteToken(req);
    if (denied) return denied;

    const json = await readJson(req);
    if ("error" in json) return json.error;

    const parsed = createEntrySchema.safeParse(json.body);
    if (!parsed.success) return validationError(parsed.error);

    return ok(await insertEntry(parsed.data), 201);
  } catch (e) {
    return serverError(e);
  }
}
