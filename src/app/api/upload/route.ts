import { requireWriteToken } from "@/lib/auth";
import { fail, limited, ok, serverError } from "@/lib/api";
import { storeCoverImage } from "@/lib/uploads";

export async function POST(req: Request) {
  try {
    const tooMany = limited(req, "upload", 20);
    if (tooMany) return tooMany;
    const denied = requireWriteToken(req);
    if (denied) return denied;

    const form = await req.formData().catch(() => null);
    if (!form) return fail(400, "VALIDATION_ERROR", "Body must be multipart/form-data");

    const result = await storeCoverImage(form.get("file"));
    if (!result.ok) return fail(400, "VALIDATION_ERROR", result.message);
    return ok({ url: result.url }, 201);
  } catch (e) {
    return serverError(e);
  }
}
