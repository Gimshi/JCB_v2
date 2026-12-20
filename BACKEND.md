# Kontrak API Backend — Website JCB Permata

Dokumen ini menjadi kontrak resmi antara backend (Next.js App Router API) dan frontend (`src/types/church.ts`, `src/components/*`).

---

## 1. Konvensi Umum

- **Base path:** `/api`
- **Format respons JSON seragam (`src/lib/api.ts`):**
  - Sukses: `{ "ok": true, "data": <T> }`
  - Gagal: `{ "ok": false, "error": { "code": "<ERROR_CODE>", "message": "<pesan>", "fieldErrors"?: { "<field>": ["<pesan>"] } } }`
- **Autentikasi Admin:** hanya ada satu jenis akun (admin), tanpa role. Endpoint bertanda "Admin" menerima salah satu dari:
  - **Sesi login:** cookie `jcb_session` (httpOnly) yang diset setelah login di `/login`. Ini jalur yang dipakai portal admin.
  - **Kunci API:** header `x-admin-key: <ADMIN_API_KEY>` untuk skrip/integrasi.
  - Tanpa keduanya, atau kunci salah, respons `401` (`code: "UNAUTHORIZED"`).
  - Server Action admin memakai pemeriksaan sesi yang sama dan mengembalikan `{ ok: false, error: { code: "UNAUTHORIZED" } }` bila sesi berakhir.
- **Zona Waktu:**
  - Seluruh tanggal dan jam input/output memakai WIB (`Asia/Jakarta`), disimpan sebagai UTC di database.
  - Format tanggal: `YYYY-MM-DD`, format jam: `HH:mm`.
- **Penyimpanan File:**
  - File warta PDF disimpan sementara di disk lokal (`STORAGE_DIR` / `./storage`, masuk `.gitignore`) melalui interface `FileStorage` (`src/lib/storage.ts`).

---

## 2. Ringkasan Endpoint

| Modul | Method & Path | Akses | Ringkasan |
|---|---|---|---|
| Jadwal Ibadah | `GET /api/jadwal-ibadah` | Publik | Daftar jadwal mendatang (atau semua dengan `?all=1`) |
| Jadwal Ibadah | `POST /api/jadwal-ibadah` | Admin | Tambah jadwal baru |
| Jadwal Ibadah | `PUT /api/jadwal-ibadah/[id]` | Admin | Ubah jadwal |
| Jadwal Ibadah | `DELETE /api/jadwal-ibadah/[id]` | Admin | Hapus jadwal |
| Warta Jemaat | `GET /api/warta` | Publik | Daftar warta urut `publishedAt` terbaru |
| Warta Jemaat | `GET /api/warta/[id]/file` | Publik | Stream PDF (`inline` / `?download=1` `attachment`) |
| Warta Jemaat | `POST /api/warta` | Admin | Unggah warta PDF baru (`multipart/form-data`) |
| Warta Jemaat | `PUT /api/warta/[id]` | Admin | Ubah metadata dan/atau ganti file PDF |
| Warta Jemaat | `DELETE /api/warta/[id]` | Admin | Hapus warta beserta file di storage |
| Kartu Jemaat | `POST /api/kartu-jemaat` | Publik | Kirim pendaftaran kartu jemaat (`PENDING`) |
| Kartu Jemaat | `GET /api/admin/kartu-jemaat` | Admin | Daftar pendaftar, filter status, pencarian, jumlah per status |
| Kartu Jemaat | `PATCH /api/admin/kartu-jemaat/[id]` | Admin | Approve (terbit `YYYY-MM-NN`) atau Reject dengan alasan |
| Kartu Jemaat | `GET /api/kartu/[token]` | Publik | Ambil data kartu terbit via token acak (tanpa nomor WA) |
| Saat Teduh | `GET /api/saat-teduh` | Publik / Admin | Daftar renungan `PUBLISHED` (atau semua/`DRAFT` bila admin) |
| Saat Teduh | `POST /api/saat-teduh` | Admin | Tambah renungan harian baru |
| Saat Teduh | `PUT /api/saat-teduh/[id]` | Admin | Ubah renungan harian |
| Saat Teduh | `DELETE /api/saat-teduh/[id]` | Admin | Hapus renungan harian |
| Pelayanan | `POST /api/pelayanan` | Publik | Kirim formulir komitmen pelayanan (status `NEW`) |
| Pelayanan | `GET /api/pelayanan` | Admin | Daftar pendaftar pelayanan, filter status |
| Pelayanan | `PATCH /api/pelayanan/[id]` | Admin | Ubah status tindak lanjut |
| Pelayanan | `DELETE /api/pelayanan/[id]` | Admin | Hapus pendaftaran |

---

## 3. Detail Kontrak Per Modul

### A. Jadwal Ibadah (M1)

Kategori yang diterima (`category`): label tampilan `"Ibadah Raya"`, `"Youth & Pemuda"`, `"Anak & Keluarga"`, `"Doa & Puasa"` (atau kode enum `IBADAH_RAYA`, `YOUTH_PEMUDA`, `ANAK_KELUARGA`, `DOA_PUASA`). Respons selalu mengembalikan label tampilan.

#### `GET /api/jadwal-ibadah` (Publik)
- **Query:**
  - `category` (opsional): label atau enum kategori.
  - `from` (opsional): `YYYY-MM-DD`.
  - `to` (opsional): `YYYY-MM-DD` (`from <= to`).
  - `limit` (opsional): integer `1..200`, default `100`.
  - `all` (opsional): `"0"` (default, hanya jadwal mendatang) atau `"1"` (sertakan jadwal lampau).
- **Contoh Respons `200`:**
```json
{
  "ok": true,
  "data": [
    {
      "id": "cm...",
      "title": "Ibadah Raya Minggu",
      "category": "Ibadah Raya",
      "date": "2026-12-20",
      "time": "09:00",
      "location": "Ruang Utama JCB Permata",
      "speaker": "Pdt. Daniel"
    }
  ]
}
```

#### `POST /api/jadwal-ibadah` (Admin)
- **Body JSON:** `{ "title": string, "category": string, "date": "YYYY-MM-DD", "time": "HH:mm", "location": string, "speaker": string }`
- **Respons `201`:** `{ "ok": true, "data": <WorshipSchedule> }`

#### `PUT /api/jadwal-ibadah/[id]` (Admin)
- **Body JSON:** sama dengan `POST`.
- **Respons `200`:** `{ "ok": true, "data": <WorshipSchedule> }` | **`404`:** `NOT_FOUND`.

#### `DELETE /api/jadwal-ibadah/[id]` (Admin)
- **Respons `200`:** `{ "ok": true, "data": { "id": "..." } }` | **`404`:** `NOT_FOUND`.

---

### B. Warta Jemaat (M2)

#### `GET /api/warta` (Publik)
- **Query:**
  - `q` (opsional): kata kunci pada `title` atau `summary` (maks. 100 karakter).
  - `page` (opsional): integer `>= 1`, default `1`.
  - `pageSize` (opsional): integer `1..100`, default `20`.
- **Urutan:** `publishedAt` terbaru dulu, lalu `createdAt` terbaru. Frontend memisahkan item pertama sebagai Edisi Terbaru dan sisanya sebagai Arsip.
- **Contoh Respons `200`:**
```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "cm...",
        "title": "Warta Jemaat Minggu II Desember 2026",
        "summary": "Jadwal Ibadah Natal dan komsel.",
        "publishedAt": "2026-12-13",
        "fileName": "warta-2026-12-13.pdf",
        "fileSize": 862208,
        "fileSizeKb": 842,
        "mimeType": "application/pdf",
        "fileUrl": "/api/warta/cm.../file",
        "createdAt": "2026-12-13T01:00:00.000Z",
        "updatedAt": "2026-12-13T01:00:00.000Z"
      }
    ],
    "page": 1,
    "pageSize": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

#### `GET /api/warta/[id]/file` (Publik)
- **Query:** `download=1` (opsional) untuk memaksa unduh (`Content-Disposition: attachment`). Tanpa parameter ini, header menggunakan `inline` agar PDF dapat dibaca langsung di tab/iframe/modal browser.
- **Headers:** `Content-Type: application/pdf`, `Content-Disposition: inline|attachment; filename="..."`, `Cache-Control: public, max-age=3600`, `X-Content-Type-Options: nosniff`.
- **Respons `404`:** JSON `{ "ok": false, "error": { "code": "NOT_FOUND", "message": "File warta tidak ditemukan." } }`.

#### `POST /api/warta` (Admin)
- **Body (`multipart/form-data`):**
  - `file` (wajib): PDF valid (`Content-Type: application/pdf`, magic bytes `%PDF-`, ukuran `<= 10 MB`).
  - `title` (wajib): string `1..200` karakter.
  - `publishedAt` (wajib): `YYYY-MM-DD`.
  - `summary` (opsional): string maks. `2000` karakter.
- **Respons `201`:** `{ "ok": true, "data": <Bulletin> }`
- **Error khusus:** `400 INVALID_FILE_TYPE`, `413 FILE_TOO_LARGE`.

#### `PUT /api/warta/[id]` (Admin)
- **Body:** `multipart/form-data` (`title`, `publishedAt`, `summary?`, `file?` opsional) atau `application/json` (ubah metadata saja).
- Jika `file` baru dikirim: file baru disimpan terlebih dahulu, record DB diperbarui, baru file lama dihapus dari storage.
- **Respons `200`:** `{ "ok": true, "data": <Bulletin> }` | **`404`:** `NOT_FOUND`.

#### `DELETE /api/warta/[id]` (Admin)
- Menghapus record warta dan file fisiknya dari storage.
- **Respons `200`:** `{ "ok": true, "data": { "id": "..." } }` | **`404`:** `NOT_FOUND`.

---

### C. Kartu Jemaat (M3)

Pemetaan field dari komponen frontend lama: `address` -> `residence`, `phone` -> `waNumber`, `birthPlace` sudah dihapus.

#### `POST /api/kartu-jemaat` (Publik)
- **Proteksi:** Rate limit 5 permintaan / 15 menit per IP (`429 RATE_LIMITED` + header `Retry-After`) dan honeypot field `website`.
- **Body JSON:**
```json
{
  "fullName": "Yohanes Budi Santoso",
  "birthDate": "1995-03-14",
  "residence": "Jl. Raya Darmo No. 12, Surabaya",
  "waNumber": "0812-3456-7890"
}
```
- **Validasi:**
  - `fullName`: min 3, maks 150 karakter.
  - `birthDate`: `YYYY-MM-DD`, tidak boleh di masa depan (WIB).
  - `residence`: min 3, maks 300 karakter.
  - `waNumber`: dinormalisasi ke `628...` (10-15 digit).
- **Respons `201`:**
```json
{
  "ok": true,
  "data": {
    "id": "cm...",
    "status": "PENDING",
    "submittedAt": "2026-12-15"
  }
}
```
- **Error:** `409 DUPLICATE_REGISTRATION` jika kombinasi `fullName` (case-insensitive) + `birthDate` + `waNumber` masih berstatus `PENDING` atau `APPROVED`.

#### `GET /api/admin/kartu-jemaat` (Admin)
- **Query:**
  - `status` (opsional): `PENDING` | `APPROVED` | `REJECTED`.
  - `q` (opsional): cari pada `fullName`, `waNumber`, atau `cardNumber`.
  - `page` (default `1`), `pageSize` (default `20`, maks `100`).
- **Contoh Respons `200`:**
```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "cm...",
        "fullName": "Yohanes Budi Santoso",
        "birthDate": "1995-03-14",
        "residence": "Jl. Raya Darmo No. 12, Surabaya",
        "waNumber": "6281234567890",
        "status": "PENDING",
        "rejectReason": null,
        "cardNumber": null,
        "cardToken": null,
        "cardUrl": null,
        "approvedAt": null,
        "submittedAt": "2026-12-15",
        "createdAt": "2026-12-15T10:00:00.000Z"
      }
    ],
    "counts": {
      "ALL": 1,
      "PENDING": 1,
      "APPROVED": 0,
      "REJECTED": 0
    },
    "page": 1,
    "pageSize": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

#### `PATCH /api/admin/kartu-jemaat/[id]` (Admin)
- **Body JSON:**
  - Approve: `{ "action": "approve" }`
  - Reject: `{ "action": "reject", "reason": "Data alamat belum jelas" }` (alasan min 3, maks 500 karakter)
- **Aturan Bisnis:**
  - Nomor kartu `YYYY-MM-NN` dihitung dari periode approve (`Asia/Jakarta`) dan di-increment atomik dalam transaksi DB melalui tabel `card_sequences`.
  - Approve bersifat **idempoten** jika status sudah `APPROVED` (mengembalikan kartu yang sudah terbit tanpa menambah counter).
  - Kuota maksimal **99 kartu/bulan**: approve ke-100 di-rollback, mengembalikan `409 QUOTA_EXCEEDED` (`"Kuota kartu bulan ini penuh, coba lagi bulan depan"`), status pendaftaran tetap `PENDING`.
  - Status `REJECTED` tidak dapat di-approve, dan `APPROVED` tidak dapat di-reject (`409 INVALID_STATUS`).
- **Respons `200`:** `{ "ok": true, "data": <MemberCardRequest> }`

#### `GET /api/kartu/[token]` (Publik)
- Mengembalikan data kartu untuk pendaftaran `APPROVED` dengan `cardToken` valid. **Tanpa `waNumber`, `residence` (alamat), maupun `id`**: link kartu dibagikan lewat WhatsApp sehingga data pribadi tidak boleh ikut terbuka.
- Token tidak ditemukan, terlalu pendek, atau pendaftaran belum `APPROVED` -> **`404 NOT_FOUND`** (`"Kartu jemaat tidak ditemukan."`).
- **Contoh Respons `200`:**
```json
{
  "ok": true,
  "data": {
    "cardNumber": "2026-12-01",
    "fullName": "Yohanes Budi Santoso",
    "birthDate": "1995-03-14",
    "approvedAt": "2026-12-15T10:05:00.000Z"
  }
}
```

---

### D. Saat Teduh (M4)

Renungan harian. Tanggal memakai `YYYY-MM-DD`.

#### `GET /api/saat-teduh` (Publik / Admin)
- **Query:** `page` (default `1`), `pageSize` (default `20`, maks `100`), `q` (cari judul/ayat/isi, maks 100 karakter), `status` (`PUBLISHED` | `DRAFT`), `all` (`"0"` default | `"1"`).
- Publik hanya mendapat renungan `PUBLISHED`. `all=1` atau `status=DRAFT` memerlukan akses admin, selain itu `401`.
- **Respons `200`:** `{ "ok": true, "data": { "items": [<Devotional>], "page", "pageSize", "total", "totalPages" } }`

```json
{
  "id": "cm...",
  "title": "Tenang di Tengah Badai",
  "date": "2026-12-16",
  "verse": "Markus 4:39",
  "content": "Isi renungan...",
  "status": "PUBLISHED"
}
```

#### `POST /api/saat-teduh` (Admin) dan `PUT /api/saat-teduh/[id]` (Admin)
- **Body JSON:** `{ "title": string (1..200), "date": "YYYY-MM-DD", "verse"?: string (maks 150), "content": string (1..20000), "status"?: "DRAFT" | "PUBLISHED" }` (default `DRAFT`).
- **Respons:** `201` (POST) / `200` (PUT) dengan `<Devotional>`; PUT ke id tak dikenal: `404 NOT_FOUND`.

#### `DELETE /api/saat-teduh/[id]` (Admin)
- **Respons `200`:** `{ "ok": true, "data": { "id": "..." } }` | **`404`:** `NOT_FOUND`.

---

### E. Pendaftaran Pelayanan (M5)

Departemen yang valid (`department`) didefinisikan di `src/lib/departments.ts`: `worship`, `media`, `usher`, `counseling`, `kids`.

#### `POST /api/pelayanan` (Publik)
- **Proteksi:** rate limit 5 permintaan / 15 menit per IP (`429 RATE_LIMITED` + `Retry-After`) dan honeypot field `website`.
- **Body JSON:**
```json
{
  "fullName": "Samuel Hartono",
  "waNumber": "0813-5557-7788",
  "email": "samuel@example.com",
  "department": "worship",
  "cgName": "CG Pemuda Darmo"
}
```
- **Validasi:** `fullName` 3..150; `waNumber` dinormalisasi ke `628...`; `email` valid maks 200; `department` salah satu kunci di atas; `cgName` opsional maks 150.
- **Respons `201`:** `{ "ok": true, "data": { "id": "cm..." } }`
- **Error:** `409 DUPLICATE_APPLICATION` bila nomor WA + departemen yang sama masih berstatus `NEW` atau `CONTACTED`.

#### `GET /api/pelayanan` (Admin)
- **Query:** `status` (`NEW` | `CONTACTED` | `DONE`, opsional), `page`, `pageSize`.
- **Respons `200`:** `{ "ok": true, "data": { "items": [<ServiceApplication>], "page", "pageSize", "total", "totalPages" } }`
- Item: `{ id, fullName, waNumber, email, department, cgName, status, submittedAt }` (`submittedAt` ISO).

#### `PATCH /api/pelayanan/[id]` (Admin)
- **Body JSON:** `{ "status": "NEW" | "CONTACTED" | "DONE" }`
- **Respons `200`:** `<ServiceApplication>` | **`404`:** `NOT_FOUND`.

#### `DELETE /api/pelayanan/[id]` (Admin)
- **Respons `200`:** `{ "ok": true, "data": { "id": "..." } }` | **`404`:** `NOT_FOUND`.

---

### F. Login Admin (Server Action)

Login bukan route handler, melainkan Server Action `loginAction` (`src/actions/auth.actions.ts`) yang dipanggil dari `/login`.

- **Input:** `{ "email": string, "password": string }`
- **Proteksi:** rate limit 5 percobaan / 15 menit per IP + email (`RATE_LIMITED`).
- **Sukses:** set cookie `jcb_session` (httpOnly, `sameSite=lax`, 8 jam; `secure` bila `x-forwarded-proto: https`), catat `audit_logs` (`LOGIN`), mengembalikan `{ ok: true, data: { redirectTo: "/admin" } }`.
- **Gagal:** `INVALID_CREDENTIALS` dengan pesan generik (tidak membedakan email salah atau password salah), `VALIDATION_ERROR`, atau `RATE_LIMITED`.
- `logoutAction` menghapus cookie dan mengarahkan ke `/login`.

---

## 4. Daftar Kode Error

| HTTP | Code | Arti |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Payload/query tidak lolos validasi Zod (disertai `fieldErrors`) |
| `400` | `INVALID_JSON` | Body bukan JSON yang valid |
| `400` | `INVALID_FORM_DATA` | Body bukan `multipart/form-data` yang valid |
| `400` | `INVALID_FILE_TYPE` | MIME bukan `application/pdf` atau magic bytes bukan `%PDF-` |
| `400` | `SPAM_DETECTED` | Field honeypot terisi |
| `401` | `UNAUTHORIZED` | Tidak ada sesi login valid dan header `x-admin-key` tidak ada/tidak cocok |
| `401` | `INVALID_CREDENTIALS` | Email atau password login salah (Server Action login) |
| `404` | `NOT_FOUND` | Resource atau file tidak ditemukan |
| `409` | `DUPLICATE_REGISTRATION` | Pendaftaran kartu duplikat masih `PENDING`/`APPROVED` |
| `409` | `DUPLICATE_APPLICATION` | Pendaftaran pelayanan duplikat (nomor WA + departemen) masih `NEW`/`CONTACTED` |
| `409` | `QUOTA_EXCEEDED` | Kuota kartu bulan berjalan (99/bulan) penuh |
| `409` | `INVALID_STATUS` | Transisi status pendaftaran tidak diizinkan |
| `413` | `FILE_TOO_LARGE` | Ukuran file PDF melebihi 10 MB |
| `429` | `RATE_LIMITED` | Batas permintaan per IP terlampaui (pendaftaran kartu, pelayanan, atau login) |
| `500` | `SERVER_MISCONFIGURED` | `ADMIN_API_KEY` belum dikonfigurasi dan tidak ada sesi login |
| `500` | `INTERNAL_ERROR` | Kesalahan internal server |
