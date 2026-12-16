import { fail, ok, readJson, serverError, validationFail } from "@/lib/api";
import { requireAdmin } from "@/lib/guard";
import { createDevotional, listDevotionals } from "@/services/devotionalService";
import { devotionalBody, devotionalListQuery } from "@/validators/devotional";

/** Publik: daftar renungan PUBLISHED; ?all=1 atau ?status=DRAFT memerlukan akses admin. */
export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = devotionalListQuery.safeParse(params);
    if (!parsed.success) return validationFail(parsed.error);

    if (parsed.data.all === "1" || parsed.data.status === "DRAFT") {
      const denied = requireAdmin(request);
      if (denied) return denied;
    }

    return ok(await listDevotionals(parsed.data));
  } catch (err) {
    return serverError(err);
  }
}

/** Admin: buat renungan harian baru. */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;

  try {
    const json = await readJson(request);
    if (json === undefined) return fail("INVALID_JSON", "Body harus JSON yang valid.", 400);
    const parsed = devotionalBody.safeParse(json);
    if (!parsed.success) return validationFail(parsed.error);
    return ok(await createDevotional(parsed.data), 201);
  } catch (err) {
    return serverError(err);
  }
}
