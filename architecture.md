# Architecture Overview

Panduan arsitektur Website JCB Permata, dibangun sebagai **Next.js Fullstack Monorepo** (App Router) dengan PostgreSQL + Prisma. Kontrak API ada di `BACKEND.md`, lingkup fitur di `PRD.md`, aturan koding di `AGENTS.md`.

---

## 1. Project Structure

```text
[Project Root]/
├── src/
│   ├── proxy.ts                  # Lapis pertama proteksi: /admin wajib login, /login diarahkan jika sudah login
│   ├── app/                      # Next.js App Router
│   │   ├── (auth)/login/         # Halaman login admin
│   │   ├── (public)/             # Halaman publik jemaat (Google Stitch)
│   │   │   ├── page.tsx          # Landing
│   │   │   ├── gereja/ ibadah/ warta/ pelayanan/
│   │   │   ├── kartu-jemaat/     # Form pendaftaran kartu
│   │   │   └── kartu/[token]/    # Kartu terbit (tautan publik)
│   │   ├── (admin)/              # Portal admin (layout memverifikasi sesi)
│   │   │   └── admin/            # page.tsx (dashboard), jadwal-ibadah/, warta/,
│   │   │                         #   saat-teduh/, kartu-jemaat/, pelayanan/
│   │   └── api/                  # Route handlers (kontrak: BACKEND.md)
│   │       ├── jadwal-ibadah/ warta/ saat-teduh/ pelayanan/
│   │       ├── kartu-jemaat/ kartu/[token]/
│   │       └── admin/kartu-jemaat/
│   ├── actions/                  # Server Actions (mutasi dari UI admin + login/logout)
│   ├── services/                 # Query & logika bisnis (akses Prisma), dipakai actions + API + halaman
│   ├── validators/               # Skema Zod (satu sumber untuk action dan API)
│   ├── components/
│   │   ├── ui/atoms/             # Komponen UI dasar
│   │   ├── public/               # Komponen halaman publik
│   │   ├── admin/                # Komponen portal admin (termasuk dashboard/)
│   │   └── shared/               # BrandLogo, modal PDF, template kartu
│   ├── lib/                      # api.ts (format respons), auth/session/password/guard,
│   │                             #   prisma, storage, rateLimit, phone, departments
│   ├── types/                    # Tipe TypeScript bersama
│   └── utils/                    # Helper tanggal, dll.
├── prisma/                       # schema.prisma, migrations/, seed.ts
├── public/images/                # Aset statis (logo-jcb.png)
├── storage/                      # File warta PDF (lokal, di-gitignore)
├── architecture.md               # Dokumen ini
├── PRD.md  BACKEND.md  AGENTS.md  README.md
```

---

## 2. Alur Sistem

```text
[Jemaat (publik)] <--> [Halaman publik (RSC)] --+
                                                  |--> services/ --> Prisma --> PostgreSQL
[Admin]  --login-->  [proxy.ts + (admin) layout]  |         |
         <--> [Portal admin] --Server Actions-----+         +--> lib/storage --> disk lokal (PDF warta)
                       |
              Form publik --> /api/kartu-jemaat, /api/pelayanan (rate limit + honeypot)
```

- **Halaman publik** adalah React Server Component yang memanggil `services/` langsung (`force-dynamic` untuk data yang berubah).
- **Form publik** (kartu jemaat, pelayanan) mengirim JSON ke route handler `/api/*`.
- **Portal admin** memakai Server Action untuk mutasi; route handler admin tersedia untuk integrasi/skrip.
- Validasi Zod dan logika bisnis dipakai bersama oleh action dan API agar perilakunya identik.

---

## 3. Autentikasi & Otorisasi

Hanya satu jenis akun: **admin**, tanpa role. Semua admin punya akses ke seluruh menu.

| Lapisan | Berkas | Fungsi |
|---|---|---|
| Kredensial | `lib/password.ts` | Hash/verify scrypt (`scrypt$salt$hash`), dipakai juga oleh seeder |
| Sesi | `lib/session.ts` | Token `base64url(payload).HMAC-SHA256`, kunci `AUTH_SECRET`, TTL 8 jam, cookie `jcb_session` |
| Login | `actions/auth.actions.ts` | Validasi, rate limit, cek password, set cookie, catat `audit_logs` |
| Proxy | `proxy.ts` | Redirect `/admin/*` ke `/login` bila tanpa sesi valid |
| Halaman | `app/(admin)/layout.tsx` | `requireSession()` (pertahanan berlapis) |
| Server Action | `lib/auth.ts` → `authorize()` | Wajib di awal setiap action admin; mengembalikan hasil `UNAUTHORIZED` |
| Route Handler | `lib/guard.ts` → `requireAdmin()` | Lolos jika ada sesi valid **atau** header `x-admin-key` = `ADMIN_API_KEY` |

Catatan: `proxy.ts` hanya lapis pertama. Jangan mengandalkannya sendirian; setiap action dan API admin tetap memeriksa sesi.

---

## 4. Data Stores (Skema Database)

PostgreSQL via Prisma (`prisma/schema.prisma`):

| Tabel | Isi utama |
|---|---|
| `users` | `id, email (unik), name, passwordHash, avatarUrl` (tanpa role) |
| `audit_logs` | `action, details, ipAddress, userId` (saat ini mencatat `LOGIN`) |
| `worship_schedules` | `title, category (enum), startsAt (UTC), location, speaker` |
| `bulletins` | `title, summary, publishedAt, storageKey, fileName, fileSize, mimeType` |
| `devotionals` | `title, date, verse, content, status (DRAFT/PUBLISHED)` |
| `member_registrations` | `fullName, birthDate, residence, waNumber, status, cardNumber, cardToken, rejectReason, approvedAt` |
| `card_sequences` | Penghitung nomor kartu per periode `YYYY-MM` (maks. 99/bulan) |
| `service_applications` | `fullName, waNumber, email, department, cgName, status (NEW/CONTACTED/DONE)` |

Penyimpanan file: antarmuka `FileStorage` (`lib/storage.ts`) dengan adapter disk lokal (`STORAGE_DIR`, default `./storage`). Mudah diganti S3/Supabase Storage.

---

## 5. Deployment & Operasional

- `docker compose up --build`: menjalankan PostgreSQL + aplikasi; migrasi otomatis, seed bila `SEED_ON_START=1`.
- Variabel penting: `DATABASE_URL`, `AUTH_SECRET` (wajib, min. 16 karakter), `ADMIN_API_KEY`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `STORAGE_DIR`.
- Di balik HTTPS, proxy harus meneruskan `x-forwarded-proto: https` agar cookie sesi ditandai `secure`.
- Seeder menyinkronkan akun admin (nama + password) setiap dijalankan; ubah password lewat `.env` lalu seed ulang.

---

## 6. Status Pengembangan

- **Selesai:** halaman publik, autentikasi admin, dashboard, dan seluruh modul (jadwal ibadah, warta, saat teduh, kartu jemaat, pelayanan) terintegrasi end-to-end dengan database.
- **Dikeluarkan dari lingkup:** manajemen Acara dan Keuangan (halaman, tabel `events`, dan role terkait sudah dihapus).
- **Ide lanjutan:** upload warta ke object storage, ganti password dari UI, audit log untuk aksi selain login.
