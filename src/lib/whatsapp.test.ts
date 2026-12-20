import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { buildRejectionMessage, buildWaHref, toWaDigits } from "@/lib/whatsapp";

describe("whatsapp helper", () => {
  test("toWaDigits menormalkan awalan 0/8 dan membuang karakter non-digit", () => {
    assert.equal(toWaDigits("0812-3456-7890"), "6281234567890");
    assert.equal(toWaDigits("81234567890"), "6281234567890");
    assert.equal(toWaDigits("+62 812 3456 7890"), "6281234567890");
    assert.equal(toWaDigits("6281234567890"), "6281234567890");
  });

  test("buildWaHref tanpa teks tidak menambah query", () => {
    assert.equal(buildWaHref("6281234567890"), "https://wa.me/6281234567890");
  });

  test("pesan penolakan memuat nama dan alasan, ter-encode di ?text=", () => {
    const msg = buildRejectionMessage("Andi Wijaya", "Alamat belum jelas");
    assert.match(msg, /Andi Wijaya/);
    assert.match(msg, /Alasan: Alamat belum jelas\./);

    const href = buildWaHref("6285611223344", msg);
    const text = new URL(href).searchParams.get("text");
    assert.equal(text, msg);
  });

  test("pesan tidak memuat URL absolut (hasil sama di server dan client)", () => {
    assert.doesNotMatch(buildRejectionMessage("Budi", "Data ganda"), /https?:\/\//);
  });
});
