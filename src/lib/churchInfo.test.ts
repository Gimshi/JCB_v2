import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { WEEKLY_SERVICES, weeklySummary } from "@/lib/churchInfo";

describe("churchInfo: jadwal rutin mingguan", () => {
  test("Ibadah Raya digabung per hari: dua sesi dalam satu ringkasan", () => {
    assert.equal(weeklySummary("Ibadah Raya"), "Minggu 07.30 & 10.00 WIB");
  });

  test("Youth & Pemuda satu sesi Sabtu 17.00 (jam yang sama dengan footer dan seed)", () => {
    assert.equal(weeklySummary("Youth & Pemuda"), "Sabtu 17.00 WIB");
  });

  test("kategori tanpa jadwal rutin mengembalikan null", () => {
    assert.equal(weeklySummary("Anak & Keluarga"), null);
  });

  test("semua jam berformat HH.mm (WIB) dan label unik", () => {
    for (const s of WEEKLY_SERVICES) assert.match(s.time, /^([01]\d|2[0-3])\.[0-5]\d$/, s.label);
    assert.equal(new Set(WEEKLY_SERVICES.map((s) => s.label)).size, WEEKLY_SERVICES.length);
  });
});
