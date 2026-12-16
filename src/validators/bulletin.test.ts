import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { MAX_PDF_BYTES, sanitizePdfFileName, validatePdfFile } from "@/validators/bulletin";

const pdfBytes = (size = 64) => {
  const b = new Uint8Array(size);
  b.set(new TextEncoder().encode("%PDF-1.4"));
  return b;
};

describe("validatePdfFile [T-API-06]", () => {
  test("PDF valid diterima", async () => {
    const r = await validatePdfFile(new File([pdfBytes()], "warta.pdf", { type: "application/pdf" }));
    assert.equal(r.ok, true);
  });

  test("bukan File atau file kosong ditolak (400)", async () => {
    for (const input of [null, undefined, "teks", new File([], "kosong.pdf", { type: "application/pdf" })]) {
      const r = await validatePdfFile(input);
      assert.equal(r.ok, false);
      if (!r.ok) assert.equal(r.status, 400);
    }
  });

  test("MIME bukan PDF ditolak (INVALID_FILE_TYPE)", async () => {
    const r = await validatePdfFile(new File([pdfBytes()], "x.pdf", { type: "text/plain" }));
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.code, "INVALID_FILE_TYPE");
  });

  test("MIME PDF tetapi isi bukan PDF (magic bytes salah) ditolak", async () => {
    const r = await validatePdfFile(
      new File([new TextEncoder().encode("<html>bukan pdf</html>")], "x.pdf", { type: "application/pdf" }),
    );
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.code, "INVALID_FILE_TYPE");
  });

  test("batas ukuran: tepat 10 MB diterima, lebih 1 byte ditolak (413)", async () => {
    const ok = await validatePdfFile(
      new File([pdfBytes(MAX_PDF_BYTES)], "pas.pdf", { type: "application/pdf" }),
    );
    assert.equal(ok.ok, true);

    const big = await validatePdfFile(
      new File([pdfBytes(MAX_PDF_BYTES + 1)], "besar.pdf", { type: "application/pdf" }),
    );
    assert.equal(big.ok, false);
    if (!big.ok) {
      assert.equal(big.status, 413);
      assert.equal(big.code, "FILE_TOO_LARGE");
    }
  });
});

describe("sanitizePdfFileName", () => {
  test("membuang karakter berbahaya dan memastikan ekstensi .pdf", () => {
    assert.equal(sanitizePdfFileName('a/b\\c"d.pdf'), "a_b_c_d.pdf");
    assert.equal(sanitizePdfFileName("laporan"), "laporan.pdf");
    assert.equal(sanitizePdfFileName("  "), "warta.pdf");
    assert.ok(!sanitizePdfFileName("x\r\nSet-Cookie: a=b.pdf").includes("\n"));
  });
});
