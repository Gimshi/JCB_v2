import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { normalizeWa } from "@/lib/phone";

describe("normalizeWa", () => {
  // T-01
  describe("[T-01] nomor WhatsApp valid", () => {
    test("awalan 08 dinormalisasi ke 628...", () => {
      assert.equal(normalizeWa("081234567890"), "6281234567890");
      assert.equal(normalizeWa("0812-3456-7890"), "6281234567890");
      assert.equal(normalizeWa("(0812) 3456-7890"), "6281234567890");
    });

    test("awalan +62 dinormalisasi ke 628...", () => {
      assert.equal(normalizeWa("+6281234567890"), "6281234567890");
      assert.equal(normalizeWa("+62 812 3456 7890"), "6281234567890");
    });

    test("awalan 628 dikenali apa adanya", () => {
      assert.equal(normalizeWa("6281234567890"), "6281234567890");
    });

    test("batas panjang 10 dan 15 digit diterima", () => {
      assert.equal(normalizeWa("081234567"), "6281234567"); // 10 digit
      assert.equal(normalizeWa("628123456789012"), "628123456789012"); // 15 digit
    });
  });

  // T-02
  describe("[T-02] nomor WhatsApp tidak valid", () => {
    test("format tanpa awalan yang dikenali ditolak", () => {
      assert.equal(normalizeWa("81234567890"), null);
      assert.equal(normalizeWa("+62081234567890"), null);
      assert.equal(normalizeWa("+181234567890"), null);
      assert.equal(normalizeWa("0211234567"), null); // telepon rumah
    });

    test("karakter non-angka ditolak", () => {
      assert.equal(normalizeWa("0812abc5678"), null);
      assert.equal(normalizeWa("0812 3456 78x0"), null);
      assert.equal(normalizeWa("08123456789;DROP"), null);
    });

    test("jumlah digit kurang atau berlebih ditolak", () => {
      assert.equal(normalizeWa("081234"), null); // < 10 digit
      assert.equal(normalizeWa("6281234567890123"), null); // > 15 digit
    });

    test("input kosong atau hanya pemisah ditolak", () => {
      assert.equal(normalizeWa(""), null);
      assert.equal(normalizeWa("   "), null);
      assert.equal(normalizeWa("- ( )"), null);
      assert.equal(normalizeWa("+"), null);
    });
  });
});
