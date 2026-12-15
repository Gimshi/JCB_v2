import { fail, ok, serverError } from "@/lib/api";
import { getPublicCardByToken } from "@/services/memberService";

type Ctx = { params: Promise<{ token: string }> };

/** Publik: ambil data kartu jemaat berdasarkan token acak (tanpa nomor WA). */
export async function GET(_request: Request, ctx: Ctx) {
  try {
    const { token } = await ctx.params;
    const card = await getPublicCardByToken(token);
    if (!card) {
      return fail("NOT_FOUND", "Kartu jemaat tidak ditemukan.", 404);
    }
    return ok(card);
  } catch (err) {
    return serverError(err);
  }
}
