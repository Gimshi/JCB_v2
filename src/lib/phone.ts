/**
 * Normalisasi nomor WhatsApp Indonesia ke format `628...` (10-15 digit).
 * Mengembalikan `null` jika format tidak valid.
 */
export function normalizeWa(input: string): string | null {
  const cleaned = input.replace(/[\s\-()]/g, "");
  if (!/^\+?\d+$/.test(cleaned)) {
    return null;
  }

  let digits: string;
  if (cleaned.startsWith("+62")) {
    digits = cleaned.slice(1);
  } else if (cleaned.startsWith("+")) {
    return null;
  } else if (cleaned.startsWith("08")) {
    digits = `62${cleaned.slice(1)}`;
  } else if (cleaned.startsWith("628")) {
    digits = cleaned;
  } else {
    return null;
  }

  return /^628\d{7,12}$/.test(digits) ? digits : null;
}
