# Product Requirement Document (PRD)

## 1. Executive Summary

Website JCB Permata menyediakan informasi bagi jemaat (jadwal ibadah, warta, renungan harian) dan layanan mandiri (pendaftaran kartu jemaat, pendaftaran pelayanan), serta portal internal bagi pengurus untuk mengelola seluruh konten dan permohonan tersebut.

> **Di luar lingkup saat ini:** manajemen Acara dan manajemen Keuangan (kas, persembahan, laporan) sudah dikeluarkan dari produk. Halaman, model data, dan role terkaitnya dihapus. Jika kelak dibutuhkan lagi, tulis ulang kebutuhannya di dokumen ini sebelum membangun.

---

## 2. Target Users & Access Control

Hanya ada dua jenis pengguna:

1. **Jemaat / Publik (tanpa login):**
   - Melihat jadwal ibadah mendatang, dengan filter kategori.
   - Membaca dan mengunduh warta jemaat (PDF).
   - Mendaftar kartu jemaat dan membuka kartu yang sudah terbit lewat tautan token.
   - Mengirim formulir komitmen pelayanan.
2. **Admin (login wajib):** satu jenis akun dengan akses ke **seluruh** menu admin. Tidak ada pembagian role.
   - Mengelola jadwal ibadah, warta, dan saat teduh (renungan).
   - Menyetujui atau menolak pengajuan kartu jemaat.
   - Menindaklanjuti pendaftar pelayanan.
   - Memakai dashboard ringkasan dan aksi instan.

Akun admin dibuat dan disinkronkan oleh seeder (`bun run db:seed`), bukan lewat UI.

---

## 3. Scope & Feature Requirements

### 3.1. Halaman Publik (Public Portal)

- **Kepatuhan Desain:** layout, komponen, dan tata letak mengikuti rancangan **Google Stitch**.
- **Branding:** memakai logo resmi JCB Permata (`public/images/logo-jcb.png`) lewat komponen `BrandLogo`.
- **Halaman:**
  - `/` Landing: hero, pemilih jadwal terdekat, jadwal per kategori.
  - `/gereja`: profil gereja (konten statis).
  - `/ibadah`: daftar jadwal ibadah dari database, dengan filter kategori.
  - `/warta`: warta terbaru dan arsip, pembaca PDF, unduh.
  - `/pelayanan`: informasi departemen dan formulir komitmen pelayanan (tersimpan ke database).
  - `/kartu-jemaat`: formulir pendaftaran kartu jemaat; `/kartu/[token]`: tampilan kartu terbit.
- **Tidak ada tombol/tautan ke area admin** di navigasi publik. Pengurus membuka `/login` langsung.
- **Tanpa mockup:** setiap tombol atau form harus benar-benar menyimpan atau mengambil data. Konten statis hanya untuk teks profil/penjelasan.

### 3.2. Autentikasi Admin

- Login email + password di `/login`; password disimpan sebagai hash scrypt.
- Sesi berupa cookie `httpOnly` bertanda tangan (8 jam), kunci dari `AUTH_SECRET`.
- Percobaan login dibatasi (5 kali / 15 menit per IP + email).
- Seluruh `/admin/*`, server action, dan API admin wajib memverifikasi sesi.

### 3.3. Dashboard Admin

- **Ringkasan (`/admin`):** kartu per menu dengan angka asli (jadwal mendatang, jumlah warta, renungan terbit/draft, kartu menunggu, pendaftar pelayanan baru) plus tombol Kelola.
- **Aksi Instan:** dari dashboard langsung dapat menyetujui kartu jemaat, menandai pendaftar pelayanan sudah dihubungi, dan menerbitkan renungan draft.
- **Menu:**
  - Kartu Jemaat: setujui (nomor `YYYY-MM-NN`, kuota 99/bulan) atau tolak dengan alasan.
  - Jadwal Ibadah: CRUD.
  - Warta Jemaat: unggah PDF (maks. 10 MB), ubah, hapus.
  - Saat Teduh: CRUD renungan harian, status Draft/Published.
  - Pendaftar Pelayanan: filter status (Baru / Sudah Dihubungi / Selesai), ubah status, hapus.

---

## 4. Non-Functional Requirements (NFR)

- **Design Fidelity:** komponen publik mencerminkan proporsi dan kerapian desain Google Stitch.
- **Layout Responsif & Density:** hindari tampilan "AI Slop" (ruang kosong atau padding berlebihan di desktop).
- **Keamanan:**
  - Semua input divalidasi dengan Zod di server.
  - Endpoint publik yang menulis data (kartu jemaat, pelayanan) memakai rate limit dan honeypot.
  - Data pribadi jemaat (nomor WhatsApp, alamat) tidak pernah dikirim ke endpoint publik.
  - File warta disimpan di storage dengan key acak, bukan URL publik langsung.
- **Zona Waktu:** seluruh tanggal/jam tampil dalam WIB (`Asia/Jakarta`), disimpan UTC.
- **Operasional:** satu perintah `docker compose up --build` menjalankan aplikasi, migrasi, dan seed (lihat README).
