import { fail, ok, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { createBulletin, listBulletins } from "@/services/bulletinService";
import { bulletinListQuery, bulletinMetadataSchema, validatePdfFile } from "@/validators/bulletin";

/** Publik: daftar warta urut terbaru, dukung ?q= dan paginasi. */
export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = bulletinListQuery.safeParse(params);
    if (!parsed.success) return validationFail(parsed.error);
    return ok(await listBulletins(parsed.data));
  } catch (err) {
    return serverError(err);
  }
}

/** Admin: unggah warta PDF baru (multipart/form-data). */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return fail("INVALID_FORM_DATA", "Body harus multipart/form-data yang valid.", 400);
    }

    const metaParsed = bulletinMetadataSchema.safeParse({
      title: formData.get("title") ?? undefined,
      summary: formData.get("summary") ?? undefined,
      publishedAt: formData.get("publishedAt") ?? undefined,
    });
    if (!metaParsed.success) return validationFail(metaParsed.error);

    const pdfResult = await validatePdfFile(formData.get("file"));
    if (!pdfResult.ok) {
      return fail(pdfResult.code, pdfResult.message, pdfResult.status, pdfResult.fieldErrors);
    }

    const created = await createBulletin(metaParsed.data, pdfResult.data);
    return ok(created, 201);
  } catch (err) {
    return serverError(err);
  }
}
