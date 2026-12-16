import "../helpers/env";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { after, beforeEach, describe, test } from "node:test";
import { GET as list, POST as upload } from "@/app/api/warta/route";
import { PUT as replace, DELETE as remove } from "@/app/api/warta/[id]/route";
import { GET as fileGet } from "@/app/api/warta/[id]/file/route";
import { storage } from "@/lib/storage";
import { MAX_PDF_BYTES } from "@/validators/bulletin";
import { prisma, resetDatabase } from "../helpers/db";
import { TEST_STORAGE_DIR } from "../helpers/env";
import { adminHeaders, formRequest, getRequest, params, readBody } from "../helpers/http";
import { bulletinForm, makePdfBytes, pdfFile } from "../helpers/pdf";

type Ctx = ReturnType<typeof params>;
const postWarta = (form: FormData, headers: Record<string, string> = adminHeaders()) =>
  upload(formRequest("POST", "/api/warta", form, headers));
const getFile = (id: string, query = "") =>
  (fileGet as (r: Request, c: Ctx) => Promise<Response>)(getRequest(`/api/warta/${id}/file${query}`), params({ id }));

const storedFiles = () => {
  try {
    return readdirSync(path.join(TEST_STORAGE_DIR, "warta"));
  } catch {
    return [];
  }
};

async function createBulletin(over: Parameters<typeof bulletinForm>[0] = {}) {
  const res = await postWarta(bulletinForm(over));
  assert.equal(res.status, 201);
  return (await readBody(res)).data as { id: string; fileUrl: string; fileName: string };
}

describe("Warta jemaat (API)", () => {
  beforeEach(async () => {
    await resetDatabase();
    for (const f of storedFiles()) await storage.delete(`warta/${f}`);
  });
  after(() => prisma.$disconnect());

  describe("[T-API-06] upload PDF warta", () => {
    test("PDF valid diterima: 201, metadata benar, file tersimpan di storage dengan key acak", async () => {
      const res = await postWarta(
        bulletinForm({ title: "Warta Minggu II Desember", summary: "Jadwal Natal", file: pdfFile("warta-2026-12-13.pdf", 2048) }),
      );
      assert.equal(res.status, 201);
      const { data } = await readBody(res);
      assert.equal(data.title, "Warta Minggu II Desember");
      assert.equal(data.publishedAt, "2026-12-13");
      assert.equal(data.fileName, "warta-2026-12-13.pdf");
      assert.equal(data.fileSize, 2048);
      assert.equal(data.mimeType, "application/pdf");
      assert.equal(data.fileUrl, `/api/warta/${data.id}/file`);

      const row = await prisma.bulletin.findUniqueOrThrow({ where: { id: data.id } });
      assert.match(row.storageKey, /^warta\/[0-9a-f-]{36}\.pdf$/); // acak, bukan nama asli
      assert.ok(!(JSON.stringify(data)).includes(row.storageKey), "storageKey tidak boleh bocor ke klien");
      assert.ok(await storage.get(row.storageKey));
    });

    test("tepat 10 MB diterima", async () => {
      const res = await postWarta(
        bulletinForm({ file: new File([makePdfBytes(MAX_PDF_BYTES)], "pas.pdf", { type: "application/pdf" }) }),
      );
      assert.equal(res.status, 201);
    });

    test("lebih dari 10 MB: 413 FILE_TOO_LARGE, tidak ada yang tersimpan", async () => {
      const res = await postWarta(
        bulletinForm({ file: new File([makePdfBytes(MAX_PDF_BYTES + 1)], "besar.pdf", { type: "application/pdf" }) }),
      );
      assert.equal(res.status, 413);
      assert.equal((await readBody(res)).error?.code, "FILE_TOO_LARGE");
      assert.equal(await prisma.bulletin.count(), 0);
      assert.deepEqual(storedFiles(), []);
    });

    test("file kosong (0 byte): 400 VALIDATION_ERROR", async () => {
      const res = await postWarta(bulletinForm({ file: new File([], "kosong.pdf", { type: "application/pdf" }) }));
      assert.equal(res.status, 400);
      assert.equal((await readBody(res)).error?.code, "VALIDATION_ERROR");
      assert.equal(await prisma.bulletin.count(), 0);
    });

    test("tanpa file sama sekali: 400", async () => {
      const res = await postWarta(bulletinForm({ file: null }));
      assert.equal(res.status, 400);
      assert.equal(await prisma.bulletin.count(), 0);
    });

    test("format salah: MIME bukan PDF ditolak 400 INVALID_FILE_TYPE", async () => {
      for (const [name, type] of [["catatan.txt", "text/plain"], ["foto.png", "image/png"], ["x.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]] as const) {
        const res = await postWarta(bulletinForm({ file: new File([makePdfBytes()], name, { type }) }));
        assert.equal(res.status, 400, name);
        assert.equal((await readBody(res)).error?.code, "INVALID_FILE_TYPE", name);
      }
      assert.equal(await prisma.bulletin.count(), 0);
    });

    test("menyamar: MIME PDF tetapi isi bukan PDF (mis. HTML/skrip): 400 INVALID_FILE_TYPE", async () => {
      const fake = new File([new TextEncoder().encode("<script>alert(1)</script>")], "palsu.pdf", { type: "application/pdf" });
      const res = await postWarta(bulletinForm({ file: fake }));
      assert.equal(res.status, 400);
      assert.equal((await readBody(res)).error?.code, "INVALID_FILE_TYPE");
      assert.deepEqual(storedFiles(), []);
    });

    test("metadata tidak valid (judul kosong, tanggal mustahil, ringkasan terlalu panjang): 400 dan tidak menyimpan file", async () => {
      for (const over of [{ title: "" }, { publishedAt: "2026-02-31" }, { publishedAt: "kemarin" }, { summary: "x".repeat(2001) }]) {
        const res = await postWarta(bulletinForm(over));
        assert.equal(res.status, 400, JSON.stringify(over).slice(0, 40));
      }
      assert.equal(await prisma.bulletin.count(), 0);
      assert.deepEqual(storedFiles(), []);
    });

    test("body bukan multipart: 400 INVALID_FORM_DATA", async () => {
      const res = await upload(
        new Request("http://localhost:3000/api/warta", { method: "POST", headers: adminHeaders({ "content-type": "text/plain" }), body: "x" }),
      );
      assert.equal(res.status, 400);
      assert.equal((await readBody(res)).error?.code, "INVALID_FORM_DATA");
    });

    test("tanpa kredensial admin: 401 dan file tidak tersimpan", async () => {
      const res = await postWarta(bulletinForm(), {});
      assert.equal(res.status, 401);
      assert.equal(await prisma.bulletin.count(), 0);
      assert.deepEqual(storedFiles(), []);
    });

    test("nama file berbahaya dibersihkan (tidak ada path traversal / header injection)", async () => {
      const { fileName } = await createBulletin({ file: pdfFile('..\\..\\etc/pass"wd\r\n.pdf') });
      assert.ok(!/[/\\"\r\n]/.test(fileName), fileName);
    });
  });

  describe("[T-API-07] pengelolaan file warta", () => {
    test("mencari warta (judul/ringkasan, tidak peka huruf besar-kecil) dan paginasi", async () => {
      await createBulletin({ title: "Warta Natal 2026", summary: "Ibadah malam Natal", publishedAt: "2026-12-20" });
      await createBulletin({ title: "Warta Paskah", summary: "Kebaktian subuh", publishedAt: "2026-04-05" });

      const byTitle = await readBody(await list(getRequest("/api/warta?q=NATAL")));
      assert.equal(byTitle.data.total, 1);
      assert.equal(byTitle.data.items[0].title, "Warta Natal 2026");

      const bySummary = await readBody(await list(getRequest("/api/warta?q=subuh")));
      assert.equal(bySummary.data.items[0].title, "Warta Paskah");

      const none = await readBody(await list(getRequest("/api/warta?q=tidakada")));
      assert.deepEqual(none.data.items, []);

      const all = await readBody(await list(getRequest("/api/warta?pageSize=1&page=2")));
      assert.equal(all.data.total, 2);
      assert.equal(all.data.totalPages, 2);
      assert.equal(all.data.items.length, 1);

      const sorted = await readBody(await list(getRequest("/api/warta")));
      assert.deepEqual(sorted.data.items.map((i: { title: string }) => i.title), ["Warta Natal 2026", "Warta Paskah"]);
    });

    test("parameter daftar tidak valid: 400", async () => {
      for (const q of ["page=0", "pageSize=0", "pageSize=101", `q=${"x".repeat(101)}`]) {
        assert.equal((await list(getRequest(`/api/warta?${q}`))).status, 400, q);
      }
    });

    test("daftar publik tidak membocorkan storageKey", async () => {
      await createBulletin();
      const raw = JSON.stringify(await readBody(await list(getRequest("/api/warta"))));
      assert.ok(!raw.includes("storageKey"));
      assert.ok(!/warta\/[0-9a-f-]{36}\.pdf/.test(raw), "path storage bocor");
    });

    test("menampilkan PDF: 200 inline dengan header keamanan dan isi sama dengan yang diunggah", async () => {
      const { id } = await createBulletin({ file: pdfFile("tampil.pdf", 4096) });
      const res = await getFile(id);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("content-type"), "application/pdf");
      assert.match(res.headers.get("content-disposition") ?? "", /^inline; filename="tampil\.pdf"$/);
      assert.equal(res.headers.get("x-content-type-options"), "nosniff");
      assert.equal(res.headers.get("content-length"), "4096");
      const bytes = new Uint8Array(await res.arrayBuffer());
      assert.deepEqual(bytes, makePdfBytes(4096));
      assert.equal(new TextDecoder().decode(bytes.slice(0, 5)), "%PDF-");
    });

    test("mengunduh PDF: ?download=1 memakai Content-Disposition attachment", async () => {
      const { id } = await createBulletin({ file: pdfFile("unduh.pdf") });
      const res = await getFile(id, "?download=1");
      assert.equal(res.status, 200);
      assert.match(res.headers.get("content-disposition") ?? "", /^attachment; filename="unduh\.pdf"$/);
    });

    test("id tidak ada: 404 NOT_FOUND (JSON, bukan stack trace)", async () => {
      const res = await getFile("tidak-ada");
      assert.equal(res.status, 404);
      const b = await readBody(res);
      assert.equal(b.error?.code, "NOT_FOUND");
    });

    test("record ada tetapi file fisik hilang dari storage: 404 (tidak crash 500)", async () => {
      const { id } = await createBulletin();
      const row = await prisma.bulletin.findUniqueOrThrow({ where: { id } });
      await storage.delete(row.storageKey);
      assert.equal((await getFile(id)).status, 404);
    });

    test("mengganti file via PUT: file baru dipakai dan file lama dihapus dari storage", async () => {
      const { id } = await createBulletin({ file: pdfFile("lama.pdf", 100) });
      const oldKey = (await prisma.bulletin.findUniqueOrThrow({ where: { id } })).storageKey;

      const res = await (replace as (r: Request, c: Ctx) => Promise<Response>)(
        formRequest("PUT", `/api/warta/${id}`, bulletinForm({ title: "Judul Baru", file: pdfFile("baru.pdf", 300) }), adminHeaders()),
        params({ id }),
      );
      assert.equal(res.status, 200);
      const row = await prisma.bulletin.findUniqueOrThrow({ where: { id } });
      assert.notEqual(row.storageKey, oldKey);
      assert.equal(row.title, "Judul Baru");
      assert.equal(await storage.get(oldKey), null);
      assert.equal((await storage.get(row.storageKey))?.byteLength, 300);
    });

    test("mengubah metadata saja via JSON tidak menyentuh file", async () => {
      const { id } = await createBulletin();
      const before = (await prisma.bulletin.findUniqueOrThrow({ where: { id } })).storageKey;
      const res = await (replace as (r: Request, c: Ctx) => Promise<Response>)(
        new Request(`http://localhost:3000/api/warta/${id}`, {
          method: "PUT",
          headers: adminHeaders({ "content-type": "application/json" }),
          body: JSON.stringify({ title: "Hanya Judul", publishedAt: "2026-12-13" }),
        }),
        params({ id }),
      );
      assert.equal(res.status, 200);
      assert.equal((await prisma.bulletin.findUniqueOrThrow({ where: { id } })).storageKey, before);
    });

    test("menghapus warta: record dan file fisik hilang, akses berikutnya 404", async () => {
      const { id } = await createBulletin();
      const key = (await prisma.bulletin.findUniqueOrThrow({ where: { id } })).storageKey;

      const del = await (remove as (r: Request, c: Ctx) => Promise<Response>)(
        new Request(`http://localhost:3000/api/warta/${id}`, { method: "DELETE", headers: adminHeaders() }),
        params({ id }),
      );
      assert.equal(del.status, 200);
      assert.equal(await prisma.bulletin.count(), 0);
      assert.equal(await storage.get(key), null);
      assert.equal((await getFile(id)).status, 404);

      const again = await (remove as (r: Request, c: Ctx) => Promise<Response>)(
        new Request(`http://localhost:3000/api/warta/${id}`, { method: "DELETE", headers: adminHeaders() }),
        params({ id }),
      );
      assert.equal(again.status, 404);
    });
  });

  describe("isolasi storage pengujian", () => {
    test("storage test berada di folder sementara OS, bukan ./storage milik aplikasi", () => {
      assert.ok(TEST_STORAGE_DIR.includes("jcb-test-storage-"));
      assert.notEqual(path.resolve(TEST_STORAGE_DIR), path.resolve("storage"));
    });

    test("storage menolak key berbahaya (path traversal)", async () => {
      for (const key of ["../rahasia.txt", "/etc/passwd", "warta/../../x", "warta//x.pdf", ".env"]) {
        await assert.rejects(() => storage.get(key), /Storage key/, key);
      }
    });
  });
});
