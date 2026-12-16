# AGENTS.md - Rules & Context for AI Agent (Antigravity)

Dokumen ini berisi aturan wajib bagi AI Agent (Antigravity) saat menulis, mengenerate, atau merestrukturisasi kodingan pada proyek ini.

---

## 1. Primary Context

Sebelum mulai mengoding, Agent wajib membaca file panduan utama:

- `architecture.md`: Struktur folder, alur sistem, lapisan autentikasi, dan skema database.
- `PRD.md`: Lingkup fitur, jenis pengguna, dan persyaratan proyek.
- `BACKEND.md`: Kontrak API (endpoint, payload, kode error). Perbarui bila endpoint berubah.

---

## 2. Tech Stack Standards

- **Framework:** Next.js (App Router, React Server Components).
- **Styling:** Tailwind CSS.
- **Language:** TypeScript (Strict mode, NO `any` types).
- **Database / ORM:** PostgreSQL / Prisma ORM (migrasi di `prisma/migrations/`).
- **Autentikasi:** sesi cookie bertanda tangan buatan sendiri (`src/lib/session.ts`), tanpa NextAuth/Supabase Auth.
- **Form Handling:** React Hook Form + Zod Validation.

---

## 3. UI/UX & Anti-AI Slop Rules (PENTING)

1. **Google Stitch Fidelity:**
   - Untuk semua komponen dan halaman publik di `src/app/(public)/`, WAJIB mengikuti layout, warna, dan proporsi dari desain Google Stitch yang dirujuk.
2. **Prevent Narrow / Sparse Layouts (Anti-AI Slop):**
   - Gunakan container lebar standar: `max-w-7xl` atau `container mx-auto px-4 sm:px-6 lg:px-8` untuk halaman publik.
   - JANGAN gunakan container sempit (`max-w-md` atau `max-w-2xl`) pada layout utama halaman publik.
   - Hindari padding vertikal berlebihan (misal: `py-24` atau `py-32`). Gunakan spacing responsif yang seimbang seperti `py-6 md:py-12`.
   - Manfaatkan Tailwind Grid (`grid-cols-1 md:grid-cols-3 lg:grid-cols-4`) agar konten terisi seimbang dan tidak menyisakan ruang kosong yang aneh di layar desktop.

---

## 4. Coding & Security Rules

- **Server Actions:** Gunakan Next.js Server Actions untuk mutasi data dari UI admin.
- **Validation:** Semua form input dan payload request divalidasi dengan Zod di `src/validators/`. Skema yang sama dipakai oleh action dan API.
- **Akses Admin:** Hanya ada satu jenis akun (admin), tanpa role. Setiap Server Action admin WAJIB diawali `const auth = await authorize(); if (!auth.ok) return auth;`. Setiap route handler admin WAJIB memanggil `requireAdmin(request)`. Halaman admin sudah dijaga oleh `proxy.ts` dan layout `(admin)`, tetapi jangan mengandalkannya sendirian.
- **Data pribadi:** jangan pernah mengirim nomor WhatsApp atau alamat jemaat ke endpoint publik.
- **Endpoint publik yang menulis data:** wajib memakai rate limit (`src/lib/rateLimit.ts`) dan honeypot.
- **Secret:** `AUTH_SECRET` dan `ADMIN_API_KEY` hanya dibaca dari environment, tidak boleh di-commit.

---

## 5. Development Focus

- **Tanpa mockup:** jangan menambah tombol, form, atau data tampilan yang tidak terhubung ke backend. Jika fiturnya belum dibangun, jangan tampilkan UI-nya. Konten statis hanya untuk teks profil/penjelasan.
- **Status saat ini:** halaman publik, login admin, dashboard, dan modul jadwal ibadah, warta, saat teduh, kartu jemaat, serta pelayanan sudah terintegrasi dengan database.
- **Di luar lingkup:** fitur Acara dan Keuangan sudah dihapus. Jangan dibangun kembali tanpa memperbarui `PRD.md` terlebih dahulu.
- **Pengujian:** setiap endpoint, validator, atau alur UI baru harus disertai test (lihat bagian Pengujian di `README.md`). Jalankan `npm test` sebelum selesai. Test memakai database `*_test` terpisah, jangan diarahkan ke data asli. Endpoint admin baru wajib masuk matriks `PROTECTED` di `tests/api/admin-security.test.ts`.
- **Setiap perubahan skema:** buat migrasi Prisma, perbarui `architecture.md` (bagian Data Stores) dan `BACKEND.md`, serta sesuaikan seeder bila perlu.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
