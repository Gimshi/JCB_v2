import { fail, serverError } from "@/lib/api";
import { getBulletinFile } from "@/services/bulletinService";
import { sanitizePdfFileName } from "@/validators/bulletin";

type Ctx = { params: Promise<{ id: string }> };

/** Publik: stream PDF warta secara inline, atau ?download=1 sebagai attachment. */
export async function GET(request: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const download = new URL(request.url).searchParams.get("download") === "1";

    const file = await getBulletinFile(id);
    if (!file) {
      return fail("NOT_FOUND", "File warta tidak ditemukan.", 404);
    }

    const safeName = sanitizePdfFileName(file.fileName);
    const disposition = download ? "attachment" : "inline";

    return new Response(new Uint8Array(file.data), {
      status: 200,
      headers: {
        "Content-Type": file.mimeType || "application/pdf",
        "Content-Disposition": `${disposition}; filename="${safeName}"`,
        "Content-Length": String(file.data.byteLength),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return serverError(err);
  }
}
