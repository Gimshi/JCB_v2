import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { deleteDevotional, updateDevotional } from "@/services/devotionalService";
import { devotionalBody } from "@/validators/devotional";

type Ctx = { params: Promise<{ id: string }> };

const NOT_FOUND = () => fail("NOT_FOUND", "Renungan tidak ditemukan.", 404);

/** Admin: ubah renungan harian. */
export async function PUT(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    const json = await readJson(request);
    if (json === undefined) return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);
    const parsed = devotionalBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);
    const updated = await updateDevotional(id, parsed.data);
    return updated ? ok(updated) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}

/** Admin: hapus renungan harian. */
export async function DELETE(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    return (await deleteDevotional(id)) ? ok({ id }) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}
