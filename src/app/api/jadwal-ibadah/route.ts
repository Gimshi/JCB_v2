import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { createSchedule, listSchedules } from "@/services/worshipService";
import { scheduleBody, scheduleListQuery } from "@/validators/worship";

/** Publik: jadwal mendatang (atau semua dengan ?all=1), urut waktu naik. */
export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = scheduleListQuery.safeParse(params);
    if (!parsed.success) return validationFail(parsed.error);
    return ok(await listSchedules(parsed.data));
  } catch (err) {
    return serverError(err);
  }
}

/** Admin: buat jadwal. */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const json = await readJson(request);
    if (json === undefined) return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);
    const parsed = scheduleBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);
    return ok(await createSchedule(parsed.data), 201);
  } catch (err) {
    return serverError(err);
  }
}
