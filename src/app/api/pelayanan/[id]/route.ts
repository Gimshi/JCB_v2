import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { deleteApplication, updateApplicationStatus } from "@/services/serviceApplicationService";
import { serviceStatusBody } from "@/validators/service";

type Ctx = { params: Promise<{ id: string }> };

const NOT_FOUND = () => fail("NOT_FOUND", "Pendaftaran pelayanan tidak ditemukan.", 404);

/** Admin: ubah status tindak lanjut. */
export async function PATCH(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request, ["SUPER_ADMIN"]);
  if (denied) return denied;
  try {
    const { id } = await ctx.params;
    const json = await readJson(request);
    if (json === undefined) return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);
    const parsed = serviceStatusBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);
    const updated = await updateApplicationStatus(id, parsed.data.status);
    return updated ? ok(updated) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}

/** Admin: hapus pendaftaran. */
export async function DELETE(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request, ["SUPER_ADMIN"]);
  if (denied) return denied;
  try {
    const { id } = await ctx.params;
    return (await deleteApplication(id)) ? ok({ id }) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}
