# Backend Spec (Next.js) - Logic Sistem JCB

Dokumen ini melengkapi `PRD.md` dan `architecture.md`, khusus untuk sisi backend (logic sistem, data, dan akses) yang dibangun di dalam Next.js App Router. Frontend/UI dikerjakan terpisah oleh tim frontend; backend hanya menyediakan fungsi, validasi, dan data.

Status: DRAFT. Poin bertanda **[PERLU KONFIRMASI]** harus diputuskan bersama tim frontend/pemilik produk sebelum dikerjakan.

---

## 1. Ringkasan Fitur

Sumber: daftar fitur dari tim frontend.

| # | Fitur | Aktor | Ringkas |
|---|---|---|---|
| F1 | Landing page | Publik | Tampilkan jadwal ibadah terdekat, warta terbaru, saat teduh terbaru |
| F2 | Form kartu jemaat | Publik | Jemaat mengisi form pendaftaran, status awal `PENDING` |
| F3 | Approve form kartu jemaat | Admin | Setujui/tolak pengajuan; saat disetujui kartu jemaat otomatis dibuat atas nama pemohon |
| F4 | Kelola jadwal ibadah | Admin | CRUD jadwal: tanggal, tempat, pembicara |
| F5 | Upload warta jemaat | Admin | Upload PDF warta mingguan, publik mengunduh |
| F6 | Upload saat teduh | Admin | CRUD renungan teks (seperti blog tanpa gambar) |

Modul Keuangan dan Acara (admin) dari PRD lama sudah dihapus dari lingkup. Lihat bagian 9.

---

## 2. Role & Hak Akses (RBAC)

| Role | Hak |
|---|---|
| Publik (tanpa login) | Baca jadwal, warta, saat teduh; kirim form kartu jemaat; unduh kartu miliknya lewat tautan unik |
| `ADMIN` (usulan, **[PERLU KONFIRMASI]** apakah memakai `ADMIN_ACARA`) | F3, F4, F5, F6 |
| `SUPER_ADMIN` | Semua modul + kelola akun pengurus |

Aturan: setiap Server Action/route admin wajib memeriksa session dan role di server sebelum menjalankan query. Pemeriksaan di UI saja tidak dianggap cukup.

---

## 3. Alur Logic Per Fitur

### F2 + F3: Form Kartu Jemaat sampai Kartu Terbit

1. Jemaat mengisi form (publik, tanpa login).
2. Server memvalidasi dengan Zod, lalu menyimpan `MemberCardRequest` dengan status `PENDING`.
3. Admin melihat daftar pengajuan (filter status, pencarian nama).
4. Admin memilih **Approve** atau **Reject** (alasan wajib saat reject).
5. Saat Approve, dalam satu transaksi database:
   - ubah status menjadi `APPROVED`, isi `reviewedById` dan `reviewedAt`;
   - buat nomor kartu unik (format usulan `JCB-YYYY-NNNNN`, urut per tahun);
   - buat `MemberCard` yang terhubung ke pengajuan.
6. Setelah transaksi sukses, generate berkas kartu (nama pemohon, nomor, foto jika ada) dan simpan ke storage; simpan `fileUrl`.
7. Catat `AuditLog` (siapa menyetujui siapa).
8. Jemaat mengambil kartu lewat tautan unik berisi token acak (bukan ID berurutan).

Aturan penting:
- Approve harus idempoten. Menyetujui dua kali tidak boleh membuat dua kartu (pakai `@unique` pada `requestId` di `MemberCard`).
- Nomor kartu dibuat di dalam transaksi supaya tidak ada duplikat saat dua admin approve bersamaan.
- Pengajuan yang sudah `APPROVED`/`REJECTED` tidak bisa diubah statusnya lagi, kecuali SUPER_ADMIN.
- Anti-spam form publik: rate limit per IP, plus honeypot field. Cek duplikat berdasarkan nama + tanggal lahir + nomor HP.

**[PERLU KONFIRMASI]**
- Field apa saja yang ada di form (nama, tempat/tanggal lahir, alamat, nomor HP, email, foto, status baptis, dst).
- Bentuk kartu: PDF atau gambar (PNG)? Ada desain kartu dari tim frontend?
- Cara jemaat menerima kartu: unduh langsung setelah dicek status, atau dikirim lewat email/WhatsApp?
- Apakah jemaat bisa mengecek status pengajuan (butuh kode pelacakan)?

### F4: Jadwal Ibadah

- CRUD oleh admin. Field: tanggal & jam, tempat, pembicara, (opsional) judul/sesi, status `DRAFT`/`PUBLISHED`.
- Publik hanya melihat `PUBLISHED` dan tanggal ke depan, diurutkan terdekat.
- Validasi: tanggal wajib valid; tempat dan pembicara wajib tidak kosong.
- Tidak menghapus fisik jika sudah lewat, cukup `ARCHIVED` (supaya riwayat tetap ada).

**[PERLU KONFIRMASI]** Apakah ini tabel baru `WorshipSchedule` atau memakai model `Event` yang sudah ada (perlu tambah kolom `speaker`)? Usulan: tabel baru, karena ibadah rutin berbeda sifatnya dari acara/kegiatan.

### F5: Warta Jemaat (PDF)

- Admin mengunggah satu PDF per minggu beserta judul dan tanggal terbit.
- Validasi server: hanya `application/pdf`, ukuran maksimum (usulan 10 MB), cek isi file (magic bytes), bukan hanya ekstensi.
- File disimpan di storage; database hanya menyimpan URL, nama, ukuran, dan tanggal terbit.
- Publik: daftar warta terbaru dan tautan unduh. Warta terbaru tampil di landing page.
- Hapus atau ganti file: file lama di storage ikut dibersihkan.

**[PERLU KONFIRMASI]** Apakah kartu pengumuman teks yang ada di mockup `/warta` (Baptisan, Donor Darah) tetap dipakai, dipindah ke Acara, atau dihapus?

### F6: Saat Teduh (Renungan Teks)

- CRUD oleh admin. Field: judul, tanggal, ayat Alkitab (referensi), isi renungan, status `DRAFT`/`PUBLISHED`.
- Slug dibuat otomatis dari judul dan dijamin unik.
- Isi berupa teks biasa atau Markdown sederhana. Jika Markdown, hasil render harus disanitasi di server (cegah XSS).
- Publik: daftar terbaru dengan paginasi, halaman detail per slug.

**[PERLU KONFIRMASI]** Satu renungan per hari atau bebas? Boleh ada penulis lebih dari satu (tampilkan nama penulis)?

---

## 4. Model Data (Prisma)

Model yang tersisa di `prisma/schema.prisma`: `User`, `Event`, `AuditLog`. Model keuangan sudah dihapus.

Model baru yang diusulkan:

```prisma
enum RequestStatus { PENDING APPROVED REJECTED }
enum PublishStatus { DRAFT PUBLISHED ARCHIVED }

model MemberCardRequest {
  id           String        @id @default(cuid())
  fullName     String
  birthPlace   String?
  birthDate    DateTime?
  phone        String
  email        String?
  address      String?
  photoUrl     String?
  status       RequestStatus @default(PENDING)
  rejectReason String?
  reviewedById String?
  reviewedBy   User?         @relation(fields: [reviewedById], references: [id])
  reviewedAt   DateTime?
  card         MemberCard?
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  @@index([status, createdAt])
  @@map("member_card_requests")
}

model MemberCard {
  id         String            @id @default(cuid())
  cardNumber String            @unique
  token      String            @unique   // tautan unduh publik
  fileUrl    String?
  requestId  String            @unique
  request    MemberCardRequest @relation(fields: [requestId], references: [id])
  issuedAt   DateTime          @default(now())

  @@map("member_cards")
}

model WorshipSchedule {
  id        String        @id @default(cuid())
  startsAt  DateTime
  location  String
  speaker   String
  title     String?
  status    PublishStatus @default(PUBLISHED)
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt

  @@index([status, startsAt])
  @@map("worship_schedules")
}

model Bulletin {            // Warta jemaat (PDF)
  id          String        @id @default(cuid())
  title       String
  publishedAt DateTime
  fileUrl     String
  fileName    String
  fileSize    Int
  status      PublishStatus @default(PUBLISHED)
  createdAt   DateTime      @default(now())

  @@index([status, publishedAt])
  @@map("bulletins")
}

model Devotional {          // Saat teduh
  id          String        @id @default(cuid())
  title       String
  slug        String        @unique
  verse       String?
  content     String        @db.Text
  publishedAt DateTime
  authorId    String
  author      User          @relation(fields: [authorId], references: [id])
  status      PublishStatus @default(PUBLISHED)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  @@index([status, publishedAt])
  @@map("devotionals")
}
```

Relasi balik ke `User` (`reviewedRequests`, `devotionals`) perlu ditambahkan saat schema disusun. 

---

## 5. Struktur Folder Backend

Mengikuti struktur di `architecture.md`. Yang ditambahkan khusus backend:

```text
src/
├── lib/
│   ├── prisma.ts                 # sudah ada
│   ├── auth.ts                   # konfigurasi session/auth
│   ├── guard.ts                  # requireRole(["ADMIN", ...]) dipanggil di tiap action
│   ├── storage.ts                # upload/hapus file (PDF, foto, kartu)
│   ├── rate-limit.ts             # pembatas request form publik
│   └── audit.ts                  # helper tulis AuditLog
├── validators/                   # Zod schema, satu file per fitur
│   ├── member-card.ts
│   ├── worship-schedule.ts
│   ├── bulletin.ts
│   └── devotional.ts
├── services/                     # query + logic bisnis (tanpa urusan UI)
│   ├── memberCardService.ts      # submit, list, approve (transaksi), reject
│   ├── cardGenerator.ts          # buat berkas kartu dari data jemaat
│   ├── worshipService.ts
│   ├── bulletinService.ts
│   └── devotionalService.ts
├── actions/                      # Server Actions (pintu masuk mutasi dari UI)
│   ├── member-card.actions.ts
│   ├── worship.actions.ts
│   ├── bulletin.actions.ts
│   └── devotional.actions.ts
└── app/
    └── api/
        ├── cards/[token]/route.ts   # unduh kartu lewat token
        └── bulletins/[id]/route.ts  # unduh warta (jika perlu hitung unduhan)
```

Pembagian tanggung jawab:
- **validators**: bentuk dan aturan input (Zod).
- **actions**: cek login dan role, validasi, panggil service, `revalidatePath`, kembalikan hasil `{ ok, error }`.
- **services**: logic dan akses database. Tidak tahu soal request atau session.
- UI (tim frontend) hanya memanggil action dan menampilkan hasilnya.

---

## 6. Daftar Operasi (Kontrak untuk Frontend)

| Operasi | Jenis | Akses | Input utama | Hasil |
|---|---|---|---|---|
| `submitMemberCardRequest` | Action | Publik | data form | `{ ok, requestId }` |
| `listMemberCardRequests` | Query | Admin | status, kata kunci, halaman | daftar + total |
| `approveMemberCardRequest` | Action | Admin | `requestId` | `{ ok, cardNumber, cardUrl }` |
| `rejectMemberCardRequest` | Action | Admin | `requestId`, `reason` | `{ ok }` |
| `getMemberCardByToken` | Route GET | Publik (token) | `token` | berkas kartu |
| `listWorshipSchedules` | Query | Publik / Admin | rentang tanggal, status | daftar |
| `create/update/deleteWorshipSchedule` | Action | Admin | data jadwal | `{ ok }` |
| `listBulletins` | Query | Publik / Admin | halaman | daftar |
| `uploadBulletin` | Action | Admin | `FormData` (file PDF, judul, tanggal) | `{ ok, id }` |
| `deleteBulletin` | Action | Admin | `id` | `{ ok }` |
| `listDevotionals` / `getDevotionalBySlug` | Query | Publik / Admin | halaman / slug | daftar / detail |
| `create/update/deleteDevotional` | Action | Admin | data renungan | `{ ok, slug }` |

Format error seragam: `{ ok: false, error: { code, message, fieldErrors? } }`, supaya frontend bisa menampilkan error per field tanpa menebak.

---

## 7. Keamanan & Validasi

- Semua input (form dan payload) divalidasi Zod di server. Validasi client tidak dipercaya.
- Cek session dan role di setiap action admin (`requireRole`).
- Upload file: batasi tipe, ukuran, dan nama file (jangan pakai nama asli dari user sebagai path).
- Data pribadi jemaat (nomor HP, alamat, tanggal lahir) hanya terlihat oleh admin. Kartu hanya bisa diunduh lewat token acak.
- Rate limit dan honeypot pada form publik.
- Teks buatan admin (saat teduh) disanitasi sebelum dirender.
- Aksi sensitif (approve, reject, hapus) ditulis ke `AuditLog`.
- Password disimpan sebagai hash (kolom `passwordHash` sudah ada), tidak pernah dikembalikan ke client.

---

## 8. Keputusan Teknis yang Harus Dibuat

1. **Konfigurasi deploy.** `output: "export"` di `next.config.ts` hanya untuk tahap mockup (GitHub Pages). Saat backend mulai disambungkan, opsi ini perlu dihapus karena static export tidak mendukung Server Actions dan route dinamis. Bukan blocker untuk sekarang.
2. **Auth.** Sesuai `architecture.md`: Supabase Auth atau NextAuth. Pilih satu.
3. **Storage.** Supabase Storage atau Cloudinary, untuk PDF warta, foto jemaat, dan kartu.
4. **Pembuat kartu.** Library untuk membuat PDF/gambar di server dipilih setelah bentuk dan desain kartu pasti. Cek dokumentasi versi terbaru sebelum memilih.
5. **Database.** PostgreSQL (lokal, Supabase, atau Neon). Perlu satu database bersama jika tim frontend ikut menjalankan data asli.

---

## 9. Hubungan dengan PRD Lama

- Modul Keuangan (kas, nota, laporan) dan role `BENDAHARA`: **dihapus** dari kode dan schema.
- CRUD Acara di admin: **dihapus**. Halaman publik `/acara` beserta `eventService` dan model `Event` masih dipertahankan sementara (**[PERLU KONFIRMASI]** apakah dipakai atau diganti Jadwal Ibadah F4).
- Warta (teks pengumuman): diganti F5, warta menjadi PDF.
- `PRD.md` dan `architecture.md` belum diperbarui, masih menyebut Keuangan dan Acara.

---

## 10. Urutan Pengerjaan (Usulan)

1. Putuskan butir bagian 8 (terutama deploy dan auth) dan semua **[PERLU KONFIRMASI]**.
2. Tambah model baru ke `schema.prisma`, jalankan migrasi.
3. `lib/` dasar: auth, guard, storage, audit, rate-limit.
4. F4 Jadwal Ibadah (paling sederhana, jadi pola untuk fitur lain).
5. F6 Saat Teduh, lalu F5 Warta (menambah upload file).
6. F2 + F3 Kartu Jemaat (paling kompleks: transaksi, nomor unik, generator kartu).
7. Sambungkan ke UI bersama tim frontend, ganti data mock di `src/services/*`.
8. Uji alur utama: form masuk, approve, kartu terbit, dan percobaan akses tanpa role.
