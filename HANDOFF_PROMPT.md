# HANDOFF PROMPT (tempel ini ke AI di OS baru)

Kamu melanjutkan pekerjaan backend proyek **JCB** (website Gereja Kasih Anugerah JCB Permata) di repo ini. Sesi sebelumnya berjalan di Windows dengan Claude Code dan terputus karena pengguna pindah OS (butuh PostgreSQL lokal). Baca seluruh dokumen ini dulu, lalu lanjutkan dari bagian "Langkah Berikutnya".

Bahasa: pengguna berbicara Indonesia. Jawab dalam bahasa Indonesia, singkat, tanpa basa-basi.

---

## 1. Peran & Aturan Kerja

- Pengguna = **backend saja** (logic sistem). Temannya = UI/UX + frontend, mengerjakan UI di repo yang sama (branch `devs`). Jangan mengubah file UI milik teman kecuali diminta; ubah seperlunya saja jika perlu menyambung API.
- Pengguna menangani Git sendiri lewat IDE. **Jangan menjalankan git yang mengubah repo** (add/commit/push/pull/checkout/stash/merge/rebase/reset). Git read-only (status/diff/log) boleh. Jika diminta, cukup tuliskan teks commit message.
- Baca `AGENTS.md`, `PRD.md`, `architecture.md`, `BACKEND.md` bila perlu. **Next.js di proyek ini versi 16 dengan breaking changes**: sebelum menulis kode Next, baca dokumen di `node_modules/next/dist/docs/` (mis. `01-app/03-api-reference/03-file-conventions/route.md`). Contoh yang sudah terkonfirmasi: `params` di Route Handler adalah **Promise** (`const { id } = await ctx.params`); folder berawalan `_` adalah *private folder* (tidak jadi route).
- TypeScript strict, **tanpa `any`**. Validasi semua input dengan Zod (v4). ORM: Prisma 6. Package manager: bun (npm juga bisa).
- Gaya jawaban: ringkas. Jangan menyalin file besar ke chat.

## 2. Alat Perencanaan: VibeDeck (WAJIB dipakai)

MCP server `vibedeck` dipakai untuk plan/todo. Workflow:
1. Awal sesi panggil `get_project_tree`.
2. Sebelum mengubah kode panggil `start_node` pada node terkait (patuhi `scope_files`, `rules`, `human_feedback`).
3. Selesai -> `submit_for_review` dengan ringkasan + checklist yang sudah dicek.
4. Revisi -> `add_revision`.
5. **Pelajaran penting:** `upsert_plan` dengan node *tanpa parent* akan memindahkan node itu ke root dan merusak hierarki. Untuk perubahan sebagian gunakan **`update_node`** (parameter: node_id, title/description/status/scope_files/rules/checklist, parent_id, group_name). Jangan upsert node setengah-setengah.
6. Pengguna menyebut VibeDeck punya fitur **import/export**; data plan aman. Jika di OS baru plan kosong, minta pengguna import file export-nya. Jika perlu membuat ulang, struktur ada di bagian 5 dokumen ini.

Grup aktif di VibeDeck: **"Backend JCB v2"** (grup lama "Backend JCB" akan dihapus pengguna, abaikan).

## 3. Konteks Proyek

- Stack: Next.js 16 App Router, React 19, Tailwind 4, Prisma 6 + PostgreSQL, react-hook-form + zod, lucide-react.
- Awalnya **mockup** (static export ke GitHub Pages). PRD lama menyebut modul Acara & Keuangan; itu **sudah dihapus** (tidak dipakai): halaman admin acara/keuangan, `financialService`, tipe finance, util currency, model `FinancialAccount/FinancialTransaction`, role `BENDAHARA`. Halaman publik `/acara` + `eventService` + model `Event` masih ada sementara (belum diputuskan dipakai/tidak).
- Frontend (teman) sudah selesai: navbar/sidebar + mobile drawer, Jadwal Ibadah per kategori (4 kategori: Ibadah Raya, Youth & Pemuda, Anak & Keluarga, Doa & Puasa), Warta (pembaca PDF modal + unduh + arsip + upload admin), Kartu Jemaat (form publik + live preview + admin tabel/filter/preview/unduh PNG/PDF/kirim WA). Semua UI masih memakai **data mock** (`src/services/mockChurchData.ts`, tipe di `src/types/church.ts`, komponen di `src/components/admin/*`, `src/components/public/kartu/*`).
- Form kartu jemaat final (spesifikasi pengguna): **Nama Lengkap, Tanggal Lahir, Tempat Tinggal, Nomor WA**. `Tempat Lahir` sudah dihapus dari form, tapi masih tersisa di tabel admin (`src/components/admin/kartu/MemberRequestsTable.tsx` ~baris 82), tipe `src/types/church.ts`, dan mock. Pemetaan field FE -> backend: `address` -> `residence`, `phone` -> `waNumber`.
- Kartu jemaat berisi: nomor `YYYY-MM-NN`, nama, tanggal lahir, tempat tinggal.

## 4. Pekerjaan Backend (job list dari pengguna)

1. `GET` warta (urut terbaru) + URL file dengan header **inline** agar terbaca di browser.
2. Tabel jadwal ibadah + `GET` publik + `POST/PUT/DELETE` khusus admin.
3. Endpoint unggah/edit/hapus warta, validasi MIME PDF, hapus file lama di storage.
4. `POST` pendaftaran (simpan + normalisasi WA) + `GET` pendaftar khusus admin + filter.
5. Generator nomor kartu unik otomatis, normalisasi WA (`628...`), endpoint kartu publik berbasis token.

## 5. Keputusan yang Sudah Diambil

- Nomor kartu `YYYY-MM-NN`: **periode dari waktu APPROVE (Asia/Jakarta)**; NN = urut per bulan dari tabel `CardSequence`, di-increment **atomik dalam transaksi** (unik walau approve bersamaan; plus `@unique cardNumber`). Kuota **99/bulan**: approve ke-100 -> rollback, HTTP 409 `QUOTA_EXCEEDED` ("Kuota kartu bulan ini penuh, coba lagi bulan depan"), pendaftaran tetap PENDING.
- Approve idempoten (sudah APPROVED -> kembalikan kartu yang ada). Reject wajib alasan.
- Kartu publik diakses lewat `cardToken` acak (>= 32 karakter URL-safe); respons **tanpa nomor WA**; token salah/belum approved -> 404 (pesan sama).
- Normalisasi WA: buang spasi/`-`/`()`; `+62...`->`62...`; `08...`->`628...`; harus diawali `628`, panjang 10-15 digit.
- Duplikat pendaftaran (nama + tgl lahir + WA, status PENDING/APPROVED) -> 409. Honeypot + rate limit per IP di form publik.
- Auth admin **sementara**: header `x-admin-key` == env `ADMIN_API_KEY` (`requireAdmin`). Diganti auth sungguhan nanti (belum ada di job list).
- Storage file sementara **lokal** (`./storage` atau `STORAGE_DIR`, di-gitignore), lewat interface `FileStorage` agar bisa diganti Supabase/S3.
- Static export hanya aktif jika `STATIC_EXPORT=1` (workflow GitHub Pages men-set-nya dan menghapus `src/app/api` sebelum build). Build default = mode server. `trailingSlash` mengikuti flag yang sama.
- Format respons API seragam: sukses `{ ok: true, data }`; gagal `{ ok: false, error: { code, message, fieldErrors? } }`.
- Pengguna menyebut pembicara/tempat/tanggal jadwal wajib; waktu WIB.

## 6. Status Saat Ini (per 2026-12-15)

**M0 - Fondasi Backend: SELESAI, status `needs_review` di VibeDeck (menunggu review pengguna).** Sudah ada:
- `next.config.ts` (static export kondisional), `.github/workflows/deploy.yml` (set `STATIC_EXPORT=1`, hapus `src/app/api`).
- `prisma/schema.prisma`: tambah enum `WorshipCategory`, `RegistrationStatus`; model `WorshipSchedule`, `Bulletin`, `MemberRegistration`, `CardSequence` (model lain yang tersisa: `User`, `Event`, `AuditLog`). `prisma validate` + `generate` lolos.
- Migrasi awal `prisma/migrations/20261215000000_init/migration.sql` (dibuat dengan `migrate diff`, **belum pernah dijalankan ke DB**) + `migration_lock.toml`.
- `src/lib/api.ts` (ok/fail/validationFail/readJson/serverError), `src/lib/guard.ts` (requireAdmin), `src/lib/storage.ts` (LocalStorage, `generateStorageKey`, anti path traversal), `src/validators/common.ts` (dateString, timeString, paginationQuery).
- `.env.example` dibuat; `.gitignore` menambah `/storage/` dan `!.env.example`.
- Teruji: storage (put/get/delete/path berbahaya ditolak), guard di `next start` (401/401/200), build server & build `STATIC_EXPORT=1` lolos.
- File-file ini **belum di-commit** (pengguna yang commit).

**Belum dikerjakan:** M1, M2, M3, M4 (semua `planned`).

## 7. Langkah Berikutnya

### A. Setup database di OS baru (blocker utama)
Pengguna tidak bisa memasang PostgreSQL di Windows. Opsi: Postgres lokal (apt/brew/docker) **atau** Postgres cloud gratis (Supabase/Neon) cukup dengan connection string.
1. `bun install`
2. Buat `.env` (jangan commit) dari `.env.example`: isi `DATABASE_URL` dan `ADMIN_API_KEY` (string acak panjang). `.env` lama berisi `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.
3. Skema:
   - DB baru/kosong: `bunx prisma migrate dev` (akan memakai migrasi init) lalu `bunx prisma generate`.
   - DB yang sebelumnya dibuat dengan `db push`: `bunx prisma migrate resolve --applied 20261215000000_init`.
4. Cek: `bunx prisma validate`, `bun run build` (build default = mode server), jalankan `bun run dev`.

### B. Lanjutkan plan VibeDeck "Backend JCB v2" (urutan disarankan)
Panggil `start_node` per modul/task, kerjakan, lalu `submit_for_review`.

- **M1 Jadwal Ibadah**
  - `GET /api/jadwal-ibadah` (publik): default hanya jadwal mendatang, urut `startsAt` asc; query `category`, `from`, `to`, `limit` (Zod); keluaran: title, category (label), date `YYYY-MM-DD`, time `HH:mm`, location, speaker.
  - `POST /api/jadwal-ibadah`, `PUT/DELETE /api/jadwal-ibadah/[id]` (admin): field wajib title, category, date, time, location, speaker; gabung date+time -> `startsAt` (WIB); 404 jika id tidak ada. File: `src/app/api/jadwal-ibadah/route.ts`, `[id]/route.ts`, `src/services/worshipService.ts`, `src/validators/worship.ts`.
- **M2 Warta**
  - `GET /api/warta` (urut `publishedAt` desc, `?q=`, paginasi, tiap item punya `fileUrl=/api/warta/[id]/file`).
  - `GET /api/warta/[id]/file`: `Content-Type: application/pdf`, `Content-Disposition: inline`; `?download=1` -> `attachment`; 404 jika tidak ada.
  - `POST /api/warta` (multipart: file, title, summary?, publishedAt), `PUT/DELETE /api/warta/[id]`: validasi MIME PDF **dan** magic bytes `%PDF-`, <= 10 MB, key acak; saat ganti file: simpan baru -> update record -> baru hapus file lama; hapus warta hapus file.
- **M3 Kartu Jemaat**
  - `src/lib/phone.ts` (`normalizeWa`) + unit test; `POST /api/kartu-jemaat`; `GET /api/admin/kartu-jemaat` (filter `status`, `q`, paginasi, hitungan per status); `PATCH /api/admin/kartu-jemaat/[id]` `{action: approve|reject, reason?}` dengan generator nomor di transaksi; `GET /api/kartu/[token]`.
- **M4 Integrasi & Uji**: dokumentasikan kontrak API di `BACKEND.md`, sinkronkan `src/types/church.ts` (hapus `birthPlace`; `address`->`residence`, `phone`->`waNumber`), uji alur end-to-end (daftar -> approve -> buka kartu via token; upload warta -> baca inline -> ganti -> hapus; CRUD jadwal; semua endpoint admin 401 tanpa kunci).

### C. Catatan teknis
- Route Handler tidak di-cache secara default; `params` adalah Promise.
- Endpoint admin: `const denied = requireAdmin(request); if (denied) return denied;`.
- Jangan membocorkan detail error internal; pakai `serverError()`.
- Untuk uji manual API tanpa UI: `curl -H "x-admin-key: <kunci>" ...`.
- `prisma validate` butuh `DATABASE_URL` terisi (nilai dummy cukup).
