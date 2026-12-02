import { fail, limited, ok, serverError } from "@/lib/api";
import { isEditorAuthed } from "@/lib/editor-auth";
import { storeCoverImage } from "@/lib/uploads";

/**
 * Cover-image upload for the editor UI. Authenticated by the editor session
 * cookie, so the browser never needs (or sees) API_WRITE_TOKEN.
 */
export async function POST(req: Request) {
  try {
    if (!(await isEditorAuthed())) {
      return fail(401, "UNAUTHORIZED", "Your editor session has expired. Please sign in again.");
    }
    const tooMany = limited(req, "editor-upload", 20);
    if (tooMany) return tooMany;

    const form = await req.formData().catch(() => null);
    if (!form) return fail(400, "VALIDATION_ERROR", "Body must be multipart/form-data");

    const result = await storeCoverImage(form.get("file"));
    if (!result.ok) return fail(400, "VALIDATION_ERROR", result.message);
    return ok({ url: result.url }, 201);
  } catch (e) {
    return serverError(e);
  }
}
