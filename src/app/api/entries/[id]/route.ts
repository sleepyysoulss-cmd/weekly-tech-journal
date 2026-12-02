import { getEntry, patchEntry, removeEntry } from "@/lib/entries";
import { idSchema, updateEntrySchema } from "@/lib/validation";
import { fail, limited, ok, readJson, serverError, validationError, PUBLIC_CACHE } from "@/lib/api";
import { requireWriteToken } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const id = idSchema.safeParse((await params).id);
    if (!id.success) return validationError(id.error);

    const row = await getEntry(id.data);
    if (!row) return fail(404, "NOT_FOUND", "Entry not found");

    return ok(row, 200, undefined, PUBLIC_CACHE);
  } catch (e) {
    return serverError(e);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const tooMany = limited(req, "entries:write", 30);
    if (tooMany) return tooMany;
    const denied = requireWriteToken(req);
    if (denied) return denied;

    const id = idSchema.safeParse((await params).id);
    if (!id.success) return validationError(id.error);

    const json = await readJson(req);
    if ("error" in json) return json.error;

    const parsed = updateEntrySchema.safeParse(json.body);
    if (!parsed.success) return validationError(parsed.error);

    const row = await patchEntry(id.data, parsed.data);
    if (!row) return fail(404, "NOT_FOUND", "Entry not found");

    return ok(row);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const tooMany = limited(req, "entries:write", 30);
    if (tooMany) return tooMany;
    const denied = requireWriteToken(req);
    if (denied) return denied;

    const id = idSchema.safeParse((await params).id);
    if (!id.success) return validationError(id.error);

    const row = await removeEntry(id.data);
    if (!row) return fail(404, "NOT_FOUND", "Entry not found");

    return ok({ id: row.id });
  } catch (e) {
    return serverError(e);
  }
}
