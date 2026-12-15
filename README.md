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

---

## Setup Awal (Dari Clone Baru)

Ikuti langkah berikut secara berurutan saat pertama kali menjalankan proyek di mesin baru:

### 1. Prasyarat

Pastikan sudah terpasang:
- [Bun](https://bun.sh/) (wajib direkomendasikan)
- [PostgreSQL](https://www.postgresql.org/) atau [Docker](https://www.docker.com/) untuk menjalankan container PostgreSQL

### 2. Clone & Install Dependencies

```bash
git clone <url-repo>
cd JCB_v2
bun install
```

### 3. Konfigurasi `.env`

Salin file contoh environment variable:

```bash
cp .env.example .env
```

Buka `.env` dan sesuaikan nilainya dengan database PostgreSQL yang dipakai (PostgreSQL lokal, Supabase, Neon, atau Docker):

```env
# Sesuaikan user, password, host, dan nama database PostgreSQL Anda
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/<nama_database>?schema=public"

# Kunci sementara untuk proteksi endpoint admin (/api/admin/* & mutasi /api/*)
ADMIN_API_KEY="ganti-dengan-string-acak-panjang"

# Opsional: folder penyimpanan file upload PDF (default: ./storage)
# STORAGE_DIR="storage"
```

> Jika belum memiliki PostgreSQL terpasang di perangkat, Anda bisa memakai layanan cloud (Supabase/Neon) atau menjalankan PostgreSQL lewat Docker dengan `POSTGRES_USER`, `POSTGRES_PASSWORD`, dan `POSTGRES_DB` sesuai `DATABASE_URL` Anda.

### 4. Generate Prisma Client & Jalankan Migrasi

```bash
bunx prisma generate
bunx prisma migrate deploy
```

### 5. Isi Data Awal (Seeder)

Jalankan seeder untuk mengisi akun admin awal dan data contoh (4 jadwal ibadah, 2 warta PDF beserta file fisik di `./storage/warta/`, dan 4 data pendaftaran kartu jemaat):

```bash
bun run db:seed
```

Akun admin awal yang dibuat oleh seeder:
- **Email:** `admin@jcbpermata.org` (override via `SEED_ADMIN_EMAIL`)
- **Password:** `AdminJcb123!` (override via `SEED_ADMIN_PASSWORD`)
- **Role:** `SUPER_ADMIN`

> Seeder bersifat **idempoten** (aman dijalankan ulang tanpa menduplikasi data). Jika ingin mereset data contoh jadwal, warta, dan kartu jemaat ke kondisi awal:
> ```bash
> bun run db:seed -- --reset
> ```

### 6. Jalankan Server Development

```bash
bun run dev
```

Buka [http://localhost:3000](http://localhost:3000) untuk portal publik, atau [http://localhost:3000/admin](http://localhost:3000/admin) untuk panel admin.

---

## Perintah yang Tersedia

| Perintah | Deskripsi |
| :--- | :--- |
| `bun run dev` | Menjalankan server pengembangan (`http://localhost:3000`) |
| `bun run build` | Build aplikasi mode server (aktifkan `STATIC_EXPORT=1` hanya untuk export statis) |
| `bun run start` | Menjalankan hasil production build |
| `bun run lint` | Menjalankan ESLint |
| `bunx tsc --noEmit` | Pengecekan tipe TypeScript strict |
| `bun run db:seed` | Mengisi akun admin awal dan data contoh |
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
│   └── validators/       # Skema validasi Zod v4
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
