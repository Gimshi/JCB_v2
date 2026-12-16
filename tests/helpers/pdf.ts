/** PDF minimal yang lolos validasi magic bytes (`%PDF-`). `padTo` menambah ukuran. */
export function makePdfBytes(padTo = 0): Uint8Array<ArrayBuffer> {
  const head = "%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n";
  const bytes = new Uint8Array(Math.max(padTo, head.length));
  bytes.fill(0x20);
  bytes.set(new TextEncoder().encode(head));
  return bytes;
}

export function pdfFile(name = "warta.pdf", padTo = 0): File {
  return new File([makePdfBytes(padTo)], name, { type: "application/pdf" });
}

export function bulletinForm(
  fields: { title?: string; publishedAt?: string; summary?: string; file?: File | null } = {},
): FormData {
  const form = new FormData();
  if (fields.title !== undefined) form.set("title", fields.title);
  else form.set("title", "Warta Uji");
  if (fields.publishedAt !== undefined) form.set("publishedAt", fields.publishedAt);
  else form.set("publishedAt", "2026-12-13");
  if (fields.summary !== undefined) form.set("summary", fields.summary);
  if (fields.file !== null) form.set("file", fields.file ?? pdfFile());
  return form;
}
