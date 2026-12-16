import "../helpers/env";
import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { GET, POST } from "@/app/api/jadwal-ibadah/route";
import { PUT, DELETE } from "@/app/api/jadwal-ibadah/[id]/route";
import { prisma, resetDatabase } from "../helpers/db";
import { adminHeaders, getRequest, jsonRequest, params, readBody } from "../helpers/http";

const body = (over: Record<string, unknown> = {}) => ({
  title: "Ibadah Raya Minggu",
  category: "Ibadah Raya",
  date: "2099-01-10",
  time: "09:00",
  location: "Ruang Utama JCB Permata",
  speaker: "Pdt. Daniel",
  ...over,
});

async function create(over: Record<string, unknown> = {}) {
  const res = await POST(jsonRequest("POST", "/api/jadwal-ibadah", body(over), adminHeaders()));
  assert.equal(res.status, 201);
  return (await readBody(res)).data as { id: string };
}

describe("Jadwal ibadah (API)", () => {
  beforeEach(resetDatabase);
  after(() => prisma.$disconnect());

  describe("[T-API-01] menampilkan jadwal, filter, dan parameter salah", () => {
    test("menampilkan jadwal mendatang saja secara default, terurut waktu naik", async () => {
      await create({ title: "Lampau", date: "2020-01-05" });
      await create({ title: "Kedua", date: "2099-02-01" });
      await create({ title: "Pertama", date: "2099-01-10" });

      const res = await GET(getRequest("/api/jadwal-ibadah"));
      assert.equal(res.status, 200);
      const { ok, data } = await readBody(res);
      assert.equal(ok, true);
      assert.deepEqual(
        data.map((d: { title: string }) => d.title),
        ["Pertama", "Kedua"],
      );
      assert.deepEqual(Object.keys(data[0]).sort(), [
        "category", "date", "id", "location", "speaker", "time", "title",
      ]);
      assert.equal(data[0].date, "2099-01-10");
      assert.equal(data[0].time, "09:00");
      assert.equal(data[0].category, "Ibadah Raya"); // label tampilan, bukan enum
    });

    test("?all=1 menyertakan jadwal yang sudah lewat", async () => {
      await create({ title: "Lampau", date: "2020-01-05" });
      await create({ title: "Depan", date: "2099-01-10" });
      const { data } = await readBody(await GET(getRequest("/api/jadwal-ibadah?all=1")));
      assert.equal(data.length, 2);
    });

    test("filter kategori (label maupun kode enum)", async () => {
      await create({ title: "Raya", category: "Ibadah Raya" });
      await create({ title: "Youth", category: "Youth & Pemuda" });
      const byLabel = await readBody(await GET(getRequest("/api/jadwal-ibadah?category=Youth%20%26%20Pemuda")));
      assert.deepEqual(byLabel.data.map((d: { title: string }) => d.title), ["Youth"]);
      const byCode = await readBody(await GET(getRequest("/api/jadwal-ibadah?category=YOUTH_PEMUDA")));
      assert.deepEqual(byCode.data.map((d: { title: string }) => d.title), ["Youth"]);
    });

    test("filter rentang tanggal from/to (inklusif)", async () => {
      await create({ title: "A", date: "2099-01-10" });
      await create({ title: "B", date: "2099-02-10" });
      await create({ title: "C", date: "2099-03-10" });
      const { data } = await readBody(
        await GET(getRequest("/api/jadwal-ibadah?from=2099-02-01&to=2099-02-28")),
      );
      assert.deepEqual(data.map((d: { title: string }) => d.title), ["B"]);
    });

    test("limit membatasi jumlah hasil", async () => {
      for (const d of ["2099-01-01", "2099-01-02", "2099-01-03"]) await create({ date: d });
      const { data } = await readBody(await GET(getRequest("/api/jadwal-ibadah?limit=2")));
      assert.equal(data.length, 2);
    });

    test("parameter tidak valid mengembalikan 400 VALIDATION_ERROR", async () => {
      const bad = [
        "category=Tidak%20Ada",
        "from=2099-13-40",
        "from=besok",
        "from=2099-05-01&to=2099-04-01", // from > to
        "limit=0",
        "limit=999",
        "limit=abc",
        "all=2",
      ];
      for (const q of bad) {
        const res = await GET(getRequest(`/api/jadwal-ibadah?${q}`));
        assert.equal(res.status, 400, q);
        const b = await readBody(res);
        assert.equal(b.ok, false);
        assert.equal(b.error?.code, "VALIDATION_ERROR", q);
      }
    });
  });

  describe("pengelolaan jadwal oleh admin", () => {
    test("POST dengan data tidak valid ditolak 400 beserta fieldErrors", async () => {
      const res = await POST(
        jsonRequest("POST", "/api/jadwal-ibadah", body({ title: "", time: "25:99", category: "x" }), adminHeaders()),
      );
      assert.equal(res.status, 400);
      const b = await readBody(res);
      assert.ok(b.error?.fieldErrors?.title);
      assert.ok(b.error?.fieldErrors?.time);
      assert.ok(b.error?.fieldErrors?.category);
    });

    test("POST dengan body bukan JSON ditolak 400 INVALID_JSON", async () => {
      const req = new Request("http://localhost:3000/api/jadwal-ibadah", {
        method: "POST",
        headers: adminHeaders({ "content-type": "application/json" }),
        body: "{bukan json",
      });
      const res = await POST(req);
      assert.equal(res.status, 400);
      assert.equal((await readBody(res)).error?.code, "INVALID_JSON");
    });

    test("PUT mengubah, DELETE menghapus, id tak dikenal 404", async () => {
      const { id } = await create();

      const put = await PUT(
        jsonRequest("PUT", `/api/jadwal-ibadah/${id}`, body({ title: "Diubah" }), adminHeaders()),
        params({ id }),
      );
      assert.equal(put.status, 200);
      assert.equal((await readBody(put)).data.title, "Diubah");

      const missing = await PUT(
        jsonRequest("PUT", "/api/jadwal-ibadah/tidak-ada", body(), adminHeaders()),
        params({ id: "tidak-ada" }),
      );
      assert.equal(missing.status, 404);

      const del = await DELETE(jsonRequest("DELETE", `/api/jadwal-ibadah/${id}`, undefined, adminHeaders()), params({ id }));
      assert.equal(del.status, 200);
      assert.equal(await prisma.worshipSchedule.count(), 0);

      const again = await DELETE(jsonRequest("DELETE", `/api/jadwal-ibadah/${id}`, undefined, adminHeaders()), params({ id }));
      assert.equal(again.status, 404);
    });
  });
});
