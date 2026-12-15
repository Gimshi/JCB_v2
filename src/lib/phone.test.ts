import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { normalizeWa } from "@/lib/phone";

describe("normalizeWa", () => {
  test("menormalisasi variasi nomor Indonesia valid ke 628...", () => {
    assert.equal(normalizeWa("0812-3456-7890"), "6281234567890");
    assert.equal(normalizeWa("+62 812 3456 7890"), "6281234567890");
    assert.equal(normalizeWa("(0812) 3456-7890"), "6281234567890");
    assert.equal(normalizeWa("6281234567890"), "6281234567890");
    assert.equal(normalizeWa("+6281234567890"), "6281234567890");
    assert.equal(normalizeWa("081234567"), "6281234567"); // 10 digit
    assert.equal(normalizeWa("628123456789012"), "628123456789012"); // 15 digit
  });

  test("menolak format tidak valid", () => {
    assert.equal(normalizeWa("81234567890"), null);
    assert.equal(normalizeWa("+62081234567890"), null);
    assert.equal(normalizeWa("+181234567890"), null);
    assert.equal(normalizeWa("0211234567"), null);
    assert.equal(normalizeWa("0812abc5678"), null);
    assert.equal(normalizeWa("081234"), null); // < 10 digit
    assert.equal(normalizeWa("6281234567890123"), null); // > 15 digit
    assert.equal(normalizeWa(""), null);
  });
});
