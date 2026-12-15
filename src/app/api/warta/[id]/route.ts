import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { deleteBulletin, updateBulletin } from "@/services/bulletinService";
import {
  bulletinMetadataSchema,
  validatePdfFile,
  type BulletinMetadata,
  type ValidatedPdf,
} from "@/validators/bulletin";

type Ctx = { params: Promise<{ id: string }> };

const NOT_FOUND = () => fail("NOT_FOUND", "Warta tidak ditemukan.", 404);

/** Admin: ubah metadata warta dan/atau ganti file PDF. */
export async function PUT(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    const contentType = request.headers.get("content-type") ?? "";

    let meta: BulletinMetadata;
    let pdf: ValidatedPdf | undefined;

    if (contentType.includes("multipart/form-data")) {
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
      meta = metaParsed.data;

      const rawFile = formData.get("file");
      const hasUploadedFile = rawFile instanceof File ? rawFile.size > 0 || rawFile.name !== "" : rawFile !== null;
      if (hasUploadedFile) {
        const pdfResult = await validatePdfFile(rawFile);
        if (!pdfResult.ok) {
          return fail(pdfResult.code, pdfResult.message, pdfResult.status, pdfResult.fieldErrors);
        }
        pdf = pdfResult.data;
      }
    } else {
      const json = await readJson(request);
      if (json === undefined) return fail("INVALID_JSON", "Body harus JSON atau multipart/form-data.", 400);
      const metaParsed = bulletinMetadataSchema.safeParse(json);
      if (!metaParsed.success) return validationFail(metaParsed.error);
      meta = metaParsed.data;
    }

    const updated = await updateBulletin(id, meta, pdf);
    return updated ? ok(updated) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}

/** Admin: hapus warta beserta file PDF-nya. */
export async function DELETE(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    return (await deleteBulletin(id)) ? ok({ id }) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}
