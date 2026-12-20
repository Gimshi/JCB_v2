# JCB Permata — Website & Portal Jemaat (v2)

Website resmi sistem informasi, warta PDF, jadwal ibadah, dan pendaftaran kartu jemaat **Gereja Kasih Anugerah JCB Permata**, dibangun dengan **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4**, dan **Prisma 6 (PostgreSQL)**.

---

## Fitur Utama

- **Portal Publik (Jemaat)**
  - **Beranda & Jadwal Ibadah (`/`, `/ibadah`):** Jadwal ibadah per kategori (`Ibadah Raya`, `Youth & Pemuda`, `Anak & Keluarga`, `Doa & Puasa`) langsung dari database.
  - **Warta Jemaat PDF (`/warta`):** Edisi terbaru, arsip pencarian, pembaca PDF langsung di browser (*inline*), dan tombol unduh (`?download=1`).
  - **Pendaftaran Kartu Jemaat (`/kartu-jemaat`):** Form pendaftaran (`Nama Lengkap`, `Tanggal Lahir`, `Tempat Tinggal`, `Nomor WA`) dengan validasi, normalisasi WA (`628...`), rate limit, dan live preview kartu.
  - **Kartu Digital Publik (`/kartu/[token]`):** Halaman kartu resmi yang dibagikan via WhatsApp (tanpa menampilkan nomor WA).
- **Portal Admin (`/admin`)**
  - **Kelola Jadwal Ibadah (`/admin/jadwal-ibadah`):** CRUD jadwal dengan zona waktu WIB (`Asia/Jakarta`).
  - **Kelola Warta PDF (`/admin/warta`):** Upload, edit metadata/ganti file, dan hapus PDF (validasi MIME + magic bytes `%PDF-`, maks. 10 MB) dengan pembersihan file di storage.
  - **Verifikasi Kartu Jemaat (`/admin/kartu-jemaat`):** Filter status, pencarian, Approve (generator nomor bulanan atomik `YYYY-MM-NN`, kuota 99/bulan), Reject dengan alasan, pratinjau PNG/PDF, dan kirim link kartu via WhatsApp.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Components, Server Actions, Route Handlers)
- **UI & Styling:** React 19, Tailwind CSS 4, Lucide Icons
- **Validasi:** React Hook Form + Zod v4
- **Database & ORM:** PostgreSQL 16 + Prisma 6
- **Runtime & Package Manager:** Bun (`bun@1.4+`)
- **Testing:** `node:test` + `tsx` (tanpa dependensi tambahan), database PostgreSQL khusus test

---

## Setup Proyek

Pilih salah satu cara. File `.env.example` dipakai oleh keduanya.

| | Docker / Podman | Manual |
|---|---|---|
| Yang perlu dipasang | Docker **atau** Podman (dengan Compose) | Bun + PostgreSQL |
| Cocok untuk | Setup sekali jalan, tanpa mengatur DB sendiri | Development harian dengan hot reload |

### Cara A: Docker / Podman (disarankan untuk mulai cepat)

**Prasyarat** (pilih salah satu):
- [Docker](https://docs.docker.com/get-docker/) (Docker Desktop di Windows/macOS) dengan perintah `docker compose`.
- [Podman](https://podman.io/docs/installation) dengan Compose (`podman compose`, atau `docker compose` yang diarahkan ke Podman). Di Windows/macOS pakai Podman Desktop atau `podman machine`.

**Langkah:**

```bash
git clone <url-repo>
cd JCB_v2
cp .env.example .env          # Windows PowerShell: copy .env.example .env
docker compose up --build     # pakai Podman: podman compose up --build
```

Buka http://localhost:3000. Saat container start, migrasi database dijalankan otomatis, dan (karena `SEED_ON_START=1` di `.env.example`) akun admin awal serta data contoh ikut terisi. Seeder idempoten, jadi aman dijalankan berulang.

| Service | Fungsi | Data disimpan di volume |
|---|---|---|
| `app` | Next.js mode server + API | `app_storage` (file PDF warta) |
| `db`  | PostgreSQL 16 | `db_data` |

**Pengaturan di `.env`** (semua punya nilai bawaan yang generik):

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `postgres` / `postgres` / `app` | Kredensial DB di dalam Compose |
| `ADMIN_API_KEY` | (wajib diisi) | Kunci header `x-admin-key` untuk endpoint admin. Compose menolak start jika kosong |
| `AUTH_SECRET` | (wajib diisi) | Kunci penandatangan sesi login admin (min. 16 karakter acak). Buat dengan `openssl rand -base64 32` |
| `SEED_ON_START` | `0` di Compose, `1` di `.env.example` | `1` = isi admin awal + data contoh. Set `0` di production |
| `APP_PORT` / `DB_PORT` | `3000` / `5432` | Ubah jika port di host bentrok |

**Perintah sehari-hari:**

```bash
docker compose up -d --build   # jalan di background
docker compose logs -f app     # lihat log aplikasi
docker compose down            # hentikan (data tetap aman)
docker compose down -v         # hentikan + HAPUS semua data (DB dan file upload)
```

**Catatan penting:**
- Kode yang diubah **tidak** otomatis muncul di container. Jalankan ulang `docker compose up --build`. Untuk coding sehari-hari lebih enak pakai Cara B.
- Variabel yang di-`export` di terminal mengalahkan nilai di `.env` (aturan bawaan Compose).
- Mengganti `POSTGRES_*` setelah DB pernah dibuat tidak mengubah DB yang sudah ada. Jalankan `docker compose down -v` dulu jika ingin mulai dari awal.
- **Podman:** konfigurasi memakai nama image lengkap (`docker.io/library/...`) sehingga tidak ada prompt pemilihan registry. Tidak perlu root (rootless).
- **Windows:** repo memuat `.gitattributes` agar `docker/entrypoint.sh` tetap berformat LF. Jika container langsung berhenti dengan error `no such file or directory` pada entrypoint, jalankan `git add --renormalize .` lalu build ulang.

### Cara B: Manual dari awal (tanpa Docker untuk aplikasinya)

**1. Prasyarat**
- [Bun](https://bun.sh/) 1.4 atau lebih baru (`bun --version`).
- PostgreSQL 16, dengan salah satu cara:
  - **Terpasang di komputer.** Buat database kosong, misalnya `createdb app` (atau lewat `psql` / pgAdmin).
  - **Lewat container saja untuk DB-nya:** `docker compose up -d db` (atau `podman compose up -d db`). Database `app` dibuat otomatis, siap dipakai di `localhost:5432`.
  - **Layanan cloud** seperti Supabase atau Neon. Cukup salin connection string-nya.

**2. Clone & install dependency**

```bash
git clone <url-repo>
cd JCB_v2
bun install
```

**3. Buat `.env`**

```bash
cp .env.example .env          # Windows PowerShell: copy .env.example .env
```

Untuk cara manual yang dipakai hanya variabel berikut. Variabel `POSTGRES_*`, `APP_PORT`, dan `DB_PORT` khusus Compose dan boleh diabaikan, kecuali Anda memakai `docker compose up -d db`: nilainya harus cocok dengan `DATABASE_URL`.

```env
# Format: postgresql://<user>:<password>@<host>:<port>/<nama_database>?schema=public
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/app?schema=public"

# Kunci sementara untuk endpoint admin (header x-admin-key). Ganti dengan string acak panjang.
ADMIN_API_KEY="ganti-dengan-string-acak-panjang"
AUTH_SECRET="ganti-dengan-string-acak-panjang-minimal-16"

# Opsional: folder penyimpanan file upload PDF (default: ./storage)
# STORAGE_DIR="storage"
```

**4. Generate Prisma Client & jalankan migrasi**

```bash
bunx prisma generate
bunx prisma migrate deploy
```

**5. Isi data awal (opsional, disarankan)**

```bash
bun run db:seed
```

Seeder membuat akun admin awal, 5 jadwal ibadah (tanggalnya dihitung dari hari ini, jadi selalu mendatang), 2 warta PDF (file fisik di `./storage/warta/`), dan 4 data pendaftaran kartu jemaat:
- **Email:** `admin@jcbpermata.org` (ubah lewat `SEED_ADMIN_EMAIL`)
- **Password:** `AdminJcb123!` (ubah lewat `SEED_ADMIN_PASSWORD`)

Seeder menyinkronkan akun admin setiap dijalankan (nama dan password mengikuti `SEED_ADMIN_*`), jadi ubah password di `.env` lalu jalankan `bun run db:seed` untuk menggantinya. Hanya ada satu jenis akun: admin, dengan akses ke seluruh menu. Data contoh tidak diduplikasi. Untuk mengembalikan data contoh ke kondisi awal: `bun run db:seed -- --reset`.

**6. Jalankan**

```bash
bun run dev
```

Buka http://localhost:3000 (portal publik) dan http://localhost:3000/admin (panel admin).

Untuk menjalankan build production secara lokal: `bun run build && bun run start`.

---

## Pengujian

Test memakai `node:test` yang dijalankan dengan `tsx`, mengikuti pola `src/lib/phone.test.ts`. **Tidak ada mock**: test API memakai database PostgreSQL dan storage sungguhan, tetapi terisolasi dari data asli.

| Lapisan | Lokasi | Butuh |
|---|---|---|
| Unit (nomor WA, password, sesi, validator) | `src/**/*.test.ts` | Node saja |
| Integrasi API (jadwal, warta, kartu jemaat, pelayanan, saat teduh, keamanan admin) | `tests/api/` | PostgreSQL |
| Smoke UI (render halaman, proteksi `/admin`) | `tests/ui/` | PostgreSQL + `build` |
| Kualitas (lint, `tsc`, skema Prisma, build, lockfile) | `tests/quality/` | PostgreSQL |

**Prasyarat:** Node.js 22+ (diuji di Node 26) dengan `npm`/`npx`, serta PostgreSQL yang dapat diakses lewat `DATABASE_URL` di `.env` (mis. `docker compose up -d db`). Pengujian pertama kali mengunduh `tsx` lewat `npx`, jadi butuh internet.

**Menjalankan:**

```bash
npm run test:db:setup   # sekali: buat database <nama>_test + terapkan migrasi
npm run build           # dibutuhkan smoke UI; tanpa build test itu dilewati
npm test                # unit + API + smoke UI + kualitas
```

Perintah per lapisan:

```bash
npm run test:unit       # tanpa database
npm run test:api
npm run test:ui
npm run test:quality
npm run test:build      # seperti test:quality ditambah `next build` (lambat)
```

Satu berkas saja: `npx --yes tsx --test tests/api/warta.test.ts`.

**Database test.** Nama database test diturunkan dari `DATABASE_URL` dengan akhiran `_test` (mis. `app` menjadi `app_test`). Untuk memakai database lain, set `TEST_DATABASE_URL`. Test **menolak berjalan** bila namanya tidak berakhiran `_test`, karena tiap test mengosongkan tabel. File warta yang diunggah selama test disimpan di folder sementara OS dan dihapus saat selesai, jadi `./storage` Anda tidak disentuh. Role Postgres yang dipakai harus boleh `CREATE DATABASE`. Bila tidak, buat database `<nama>_test` secara manual lalu jalankan `npm run test:db:setup` lagi.

**Cakupan.** Test API menguji: jadwal ibadah (filter dan parameter salah), keamanan admin (tanpa/salah API Key, sesi cookie palsu atau kedaluwarsa, ke 16 endpoint admin), pendaftaran kartu jemaat (normalisasi WA `628…`, duplikat 409, rate limit 429, honeypot), persetujuan dan penolakan kartu (nomor `YYYY-MM-NN`, kuota 99/bulan, token tidak membocorkan data pribadi), upload warta PDF (valid, kosong, format salah, > 10 MB), pengelolaan file warta (cari, tampil, unduh, 404), serta pelayanan dan saat teduh. Test kualitas menjalankan `eslint`, `tsc --noEmit`, `prisma validate` dan pengecekan drift migrasi, `next build` (hanya via `npm run test:build`), dan kesesuaian lockfile.

**Catatan yang diketahui.**
- `package-lock.json` tertinggal dari `package.json` (mis. `react-icons` belum ada), sehingga `npm ci` gagal. Dockerfile memakai `bun.lock`, jadi build Docker aman. Test lockfile bertanda `todo`: suite tetap hijau tetapi temuannya selalu terlapor. Perbaikan: `npm install --package-lock-only`, atau hapus `package-lock.json` bila hanya memakai bun.
- Server Action (login, tombol aksi dashboard) dan tampilan responsif di viewport nyata tidak diuji otomatis di repo, karena butuh browser automation.

> Perhatikan baris **skipped** di akhir `npm test`. Smoke UI dan beberapa pemeriksaan dilewati (bukan gagal) saat prasyaratnya tidak ada, mis. belum `build` atau `bun` tidak terpasang.

## Perintah yang Tersedia

| Perintah | Deskripsi |
| :--- | :--- |
| `bun run dev` | Menjalankan server pengembangan (`http://localhost:3000`) |
| `bun run build` | Build aplikasi mode server (aktifkan `STATIC_EXPORT=1` hanya untuk export statis) |
| `bun run start` | Menjalankan hasil production build |
| `bun run lint` | Menjalankan ESLint |
| `bunx tsc --noEmit` | Pengecekan tipe TypeScript strict |
| `npm test` | Seluruh test (unit, API, UI smoke, kualitas); lihat bagian Pengujian |
| `npm run test:db:setup` | Membuat database test (`*_test`) dan menerapkan migrasi |
| `bun run db:seed` | Mengisi akun admin awal dan data contoh |
| `bun run db:seed -- --reset` | Menghapus data contoh (jadwal, warta + file PDF, kartu, renungan) lalu seed ulang |
| `bunx prisma migrate deploy` | Menerapkan migrasi database yang belum dijalankan |
| `bunx prisma migrate reset` | Menghapus seluruh tabel, menjalankan ulang semua migrasi dari nol, lalu seed |
| `bunx prisma studio` | Membuka UI web Prisma Studio untuk melihat isi database |

---

## Struktur Folder Utama

```text
JCB_v2/
├── prisma/
│   ├── migrations/       # Migrasi SQL PostgreSQL
│   ├── schema.prisma     # Skema database Prisma
│   └── seed.ts           # Seeder akun admin & data contoh
├── storage/              # Penyimpanan file lokal (di-gitignore)
├── tests/                # Test integrasi API, smoke UI, kualitas, dan helper (env, DB, HTTP)
├── src/
│   ├── actions/          # Next.js Server Actions (mutasi UI admin)
│   ├── app/
│   │   ├── (public)/     # Halaman publik jemaat & /kartu/[token]
│   │   ├── (admin)/      # Dashboard & manajemen admin
│   │   └── api/          # Route Handlers (/api/jadwal-ibadah, /api/warta, /api/kartu-jemaat, dll.)
│   ├── components/       # Komponen UI publik, admin, dan shared
│   ├── lib/              # Helper API, guard, storage, prisma, phone, rateLimit
│   ├── services/         # Logika bisnis & query database
│   ├── types/            # Tipe TypeScript frontend
│   └── validators/       # Skema validasi Zod v4 (test unit ditulis berdampingan: *.test.ts)
├── BACKEND.md            # Kontrak resmi API Backend
├── architecture.md       # Arsitektur proyek
├── PRD.md                # Dokumen kebutuhan produk
└── AGENTS.md             # Aturan pengembangan proyek
```

---

## Dokumentasi Terkait

- [BACKEND.md](./BACKEND.md) — Kontrak endpoint API, format respons, dan daftar kode error.
- [architecture.md](./architecture.md) — Arsitektur proyek.
- [PRD.md](./PRD.md) — Lingkup fitur dan aturan akses.
- [AGENTS.md](./AGENTS.md) — Aturan koding proyek.
