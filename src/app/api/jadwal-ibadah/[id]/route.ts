import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { deleteSchedule, updateSchedule } from "@/services/worshipService";
import { scheduleBody } from "@/validators/worship";

type Ctx = { params: Promise<{ id: string }> };

const NOT_FOUND = () => fail("NOT_FOUND", "Jadwal tidak ditemukan.", 404);

export async function PUT(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await ctx.params;
    const json = await readJson(request);
    if (json === undefined) return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);
    const parsed = scheduleBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);
    const updated = await updateSchedule(id, parsed.data);
    return updated ? ok(updated) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await ctx.params;
    return (await deleteSchedule(id)) ? ok({ id }) : NOT_FOUND();
  } catch (err) {
    return serverError(err);
  }
}
