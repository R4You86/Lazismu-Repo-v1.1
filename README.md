# Repository Lazismu

Repository Lazismu adalah platform manajemen dokumen digital komprehensif yang dirancang untuk mengintegrasikan seluruh aset intelektual organisasi (skripsi, jurnal, dan laporan resmi) ke dalam wadah terpusat. Sistem ini mengusung transformasi digital dari pengarsipan konvensional menuju ekosistem pengetahuan yang modern, akuntabel, dan transparan.

## 🚀 Fitur Unggulan

### 1. Keamanan & Akses (RBAC)
- **Multi-Role Access**: Pemisahan hak akses yang ketat antara `ADMIN` (Manajemen Sistem), `VALIDATOR` (Kurasi Konten), dan `USER` (Kontributor).
- **Dedicated Login Portals**: Halaman login terpisah untuk meningkatkan keamanan dan pengalaman pengguna (misal: `/admin/login`, `/validator/login`, dan `/login` untuk user umum).
- **Verifikasi OTP**: Sistem pendaftaran yang dilengkapi verifikasi *One-Time Password* melalui email untuk validasi akun.
- **JWT Protection**: Pengamanan rute aplikasi menggunakan JSON Web Token dan sistem Proxy Auth Guard untuk memastikan integritas sesi berdasarkan `loginType`.
- **Enkripsi Data**: Keamanan kata sandi menggunakan algoritma `bcryptjs`.

### 2. Manajemen Dokumen Ilmiah
- **Metadata Mendalam**: Dukungan indeksasi SINTA, Digital Object Identifier (DOI), serta klasifikasi bidang ilmu.
- **Cloud Storage Integration**: Pengelolaan file PDF yang terhubung langsung dengan **Google Drive API** untuk efisiensi server.
- **Smart Filter**: Pencarian dokumen berdasarkan penulis, tahun, kategori, dan kata kunci yang terindeks.

### 3. Dashboard & Monitoring
- **Statistik Real-time**: Visualisasi pertumbuhan dokumen dan pengguna melalui grafik interaktif.
- **Antrean Validasi**: Ruang kerja khusus bagi Validator untuk meninjau dokumen masuk sebelum dipublikasikan ke publik.
- **User Management**: Kontrol penuh terhadap akun pengguna umum dan akun internal karyawan.

---

## ️ Teknologi yang Digunakan

- **Core**: Next.js (App Router)
- **Language**: JavaScript (ES6+)
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Alerts**: SweetAlert2
- **API Storage**: Google Drive API v3

---

## 📂 Struktur Folder
```text
src/
lazismu-repo/
├── .env                   # Variabel lingkungan untuk pengembangan
├── .env.local             # Variabel lingkungan lokal (tidak di-commit)
├── .eslintrc.json         # Konfigurasi ESLint untuk linting kode
├── .gitignore             # File/folder yang diabaikan oleh Git
├── .prettierrc.json       # Konfigurasi Prettier untuk format kode
├── next.config.js         # Konfigurasi Next.js
├── package.json           # Metadata proyek dan daftar dependensi
├── package-lock.json      # Catatan versi dependensi yang tepat
├── postcss.config.js      # Konfigurasi PostCSS (digunakan oleh Tailwind CSS)
├── prisma/                # Direktori Prisma ORM
│   ├── schema.prisma      # Skema database Prisma
│   └── seed.js            # Skrip untuk mengisi data awal ke database (opsional)
├── public/                # Aset statis (gambar, font, dll.)
│   ├── favicon.ico
│   └── logo.png
├── README.md              # Dokumentasi proyek
├── src/                   # Kode sumber aplikasi utama
│   ├── app/               # Next.js App Router (pages & API routes)
│   │   ├── admin/         # Halaman dashboard admin
│   │   │   ├── bank-data/ # Sub-halaman untuk manajemen bank data
│   │   │   │   └── page.jsx
│   │   │   ├── login/     # Portal login khusus Administrator
│   │   │   │   └── page.jsx
│   │   │   ├── page.jsx   # Dashboard statistik admin
│   │   │   └── users/     # Sub-halaman untuk manajemen pengguna
│   │   │       └── page.jsx
│   │   ├── api/           # API Routes (logika backend)
│   │   │   ├── admin/     # API khusus admin
│   │   │   │   └── stats/ # API untuk statistik admin
│   │   │   │       └── route.js
│   │   │   ├── auth/      # API untuk otentikasi (login, register, dll.)
│   │   │   │   ├── forgot-password/ # Request OTP & Reset Password
│   │   │   │   │   └── route.js
│   │   │   │   ├── login/           # Login khusus Role USER
│   │   │   │   │   └── route.js
│   │   │   │   ├── login-employee/  # Login khusus ADMIN & VALIDATOR
│   │   │   │   │   └── route.js
│   │   │   │   └── register/        # Pendaftaran user & pengiriman OTP
│   │   │   │       └── route.js
│   │   │   ├── dokumen/   # API untuk operasi dokumen
│   │   │   │   ├── [id]/  # Detail, Update Status (Approve/Reject), Delete
│   │   │   │   │   └── route.js
│   │   │   │   └── route.js # Ambil semua dokumen & Upload baru
│   │   │   └── users/     # API untuk operasi pengguna
│   │   │       └── route.js
│   │   ├── document/      # Halaman detail dokumen dinamis
│   │   │   └── [id]/      # Parameter ID dokumen
│   │   │       └── page.jsx
│   │   ├── globals.css    # Gaya global aplikasi
│   │   ├── layout.jsx     # Layout root aplikasi
│   │   ├── latest/        # Halaman dokumen terbaru
│   │   │   └── page.jsx
│   │   ├── login/         # Portal login untuk User umum
│   │   │   └── page.jsx
│   │   ├── profil/        # Halaman profil pengguna
│   │   │   └── setting/   # Pengaturan profil & riwayat unggahan user
│   │   │       └── page.jsx
│   │   ├── validator/     # Halaman dashboard validator/reviewer
│   │   │   ├── [id]/      # Halaman detail kurasi dokumen
│   │   │   ├── login/     # Portal login khusus Validator
│   │   │   └── page.jsx   # Daftar antrean validasi (Pending)
│   │   ├── unggah/        # Halaman form pengajuan dokumen
│   │   │   └── page.jsx
│   │   └── verify/        # Halaman verifikasi OTP
│   │       └── page.jsx
│   ├── components/        # Komponen React yang dapat digunakan kembali
│   │   ├── ui/            # Komponen UI generik (misal: dari Shadcn UI)
│   │   │   └── button.jsx
│   │   ├── forms/         # Komponen terkait formulir
│   │   │   └── LoginForm.jsx
│   │   ├── modals/        # Komponen modal/dialog
│   │   │   └── ConfirmModal.jsx
│   │   └── Navbar.jsx     # Komponen bilah navigasi
│   ├── hooks/             # Custom React Hooks
│   │   └── useAuth.js
│   ├── lib/               # Fungsi utilitas, konfigurasi, dan integrasi eksternal
│   │   ├── auth.js        # Utilitas terkait otentikasi
│   │   ├── google-drive.js# Integrasi Google Drive API
│   │   ├── nodemailer.js  # Konfigurasi pengiriman email OTP
│   │   ├── prisma.js      # Instance klien Prisma
│   │   └── utils.js       # Fungsi utilitas umum
│   ├── proxy.js           # Middleware proteksi rute (Auth Guard)
│   ├── styles/            # Direktori untuk stylesheet tambahan
│   │   └── _variables.css
│   ├── types/             # Definisi tipe TypeScript
│   │   └── document.d.ts
│   └── utils/             # Fungsi utilitas umum
│       └── helpers.js
├── tailwind.config.js     # Konfigurasi Tailwind CSS
└── tsconfig.json          # Konfigurasi TypeScript
```

---

## 🛠️ Instalasi & Konfigurasi

1. **Kloning Repositori**: `git clone https://github.com/username/lazismu-repo.git`
2. **Instal Dependensi**:
    ```bash
    npm install
    ```

3.  **Konfigurasi Variabel Lingkungan:**
    Buat file `.env` di root direktori dan masukkan kredensial database Anda:
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/lazismu_db?schema=public"
    DIRECT_URL="postgresql://user:password@localhost:5432/lazismu_db?schema=public"
    ```

4.  **Setup Database (Prisma):**
    Jalankan migrasi untuk membuat tabel di database:
    ```bash
    npx prisma migrate dev --name init
    npx prisma generate
    ```

5.  **Jalankan Aplikasi:**
    ```bash
    npm run dev
    ```
    Buka http://localhost:3000 di browser Anda.

---

## 🔄 Alur Kerja Manajemen Dokumen

Sistem ini menggunakan alur kurasi manual untuk menjamin kualitas konten:

1.  **Pengunggahan**: User mengisi formulir metadata dan mengunggah file PDF. Status awal dokumen adalah `PENDING`. File disimpan sementara di Google Drive dalam folder khusus antrean.
2.  **Peninjauan**: Validator atau Admin melihat daftar "Antrean Validasi". Mereka memeriksa kesesuaian metadata dan isi dokumen.
3.  **Keputusan Kurasi**:
    -   **APPROVED (Disetujui)**: Dokumen berubah status menjadi `APPROVED`. Sistem secara otomatis memindahkan file di Google Drive ke folder publik dan membuka akses baca. Dokumen kini muncul di hasil pencarian publik.
    -   **REJECTED (Ditolak)**: Dokumen berubah status menjadi `REJECTED`. Validator wajib memberikan alasan penolakan. File fisik di Google Drive akan **dihapus secara permanen** untuk efisiensi penyimpanan, dan user dapat melihat alasan penolakan di riwayat unggahan mereka.

---

## ‍💻 Cara Berinteraksi

*   **Pengguna Baru:** Silahkan masuk ke halaman `/register`, isi data diri, dan lakukan verifikasi OTP yang dikirim ke email (simulasi OTP saat ini tersimpan di database).
*   **Admin Dashboard:** Akses melalui `/admin/login`. Digunakan untuk memantau statistik global dan manajemen akun.
*   **Validator Dashboard:** Akses melalui `/validator/login`. Digunakan untuk melakukan persetujuan atau penolakan dokumen.
*   **Menambah Dokumen:** User yang telah login dapat mengakses menu **Unggah** untuk mengirimkan karya ilmiah mereka ke sistem.

---

## ⚙️ Status Optimasi Sistem

Untuk menjaga transparansi pengembangan, berikut adalah status optimasi yang ada pada versi saat ini:

| Fitur | Status | Deskripsi |
|---|---|---|
| **Pagination** | ⚠️ Partial | Menggunakan sistem `limit` pada API dokumen untuk membatasi beban data awal, namun belum mendukung navigasi per-halaman (*skip/page*). |
| **Database Indexing** | ⚠️ Basic | Indeksasi sudah diterapkan secara otomatis oleh Prisma pada kolom kunci (`ID`, `Email`, `Phone`). Optimasi untuk *Full-text search* pada judul dokumen masih dalam rencana. |
| **Caching** | ❌ None | Data diambil secara *real-time* dari database. Penggunaan Redis atau Next.js Cache belum diimplementasikan untuk saat ini. |

### Rencana Pengembangan Mendatang
- Implementasi *Server-side Pagination* lengkap untuk tabel Bank Data.
- Penambahan *Full-text Index* pada kolom judul dan abstrak untuk pencarian yang lebih cepat.
- Integrasi Redis untuk caching metadata dokumen populer.

---
*Proyek ini dikembangkan untuk kebutuhan Repository internal Lazismu.*"# Lazismu-Repo-v1.1" 
