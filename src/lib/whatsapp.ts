/** Helper tautan WhatsApp (wa.me) yang aman dipakai di client maupun server. */

/** Nomor tujuan wa.me: hanya digit, awalan 0/8 dinormalkan ke 62. */
export function toWaDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function buildWaHref(waNumber: string, text?: string): string {
  const base = `https://wa.me/${toWaDigits(waNumber)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Pesan otomatis untuk pemohon yang pengajuan kartunya ditolak (nama + alasan penolakan). */
export function buildRejectionMessage(fullName: string, reason: string): string {
  return (
    `Shalom ${fullName}, terima kasih telah mengajukan Kartu Jemaat JCB Permata. ` +
    `Mohon maaf, pengajuan Anda belum dapat kami setujui. Alasan: ${reason}. ` +
    `Anda dapat memperbaiki data lalu mengajukan kembali melalui halaman Kartu Jemaat di website gereja. ` +
    `Tuhan memberkati.`
  );
}
