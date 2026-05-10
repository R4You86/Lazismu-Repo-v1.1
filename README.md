# Repository Lazismu

Repository Lazismu adalah aplikasi manajemen dokumen berbasis web yang dibangun menggunakan **Next.js**, **Prisma**, dan **PostgreSQL**. Aplikasi ini dirancang untuk mengelola arsip digital seperti jurnal, artikel ilmiah, e-book, dan dokumen organisasi lainnya dengan sistem kontrol akses berbasis peran (RBAC).

## 🚀 Fungsionalitas Utama

### 1. Sistem Autentikasi & Keamanan
*   **Registrasi & Login:** Pengguna dapat mendaftar dengan verifikasi OTP (One-Time Password) melalui email.
*   **Role-Based Access Control (RBAC):** Membedakan akses antara `ADMIN`, `REVIEWER`, dan `USER` biasa.
*   **Proteksi Rute:** Menggunakan middleware (proxy) untuk memastikan halaman admin hanya dapat diakses oleh personil yang memiliki otoritas.
*   **Enkripsi Password:** Keamanan data pengguna menggunakan hashing `bcryptjs`.

### 2. Manajemen Dokumen (Bank Data)
*   Penyimpanan metadata dokumen (Judul, Penulis, Tahun Terbit, Akreditasi, dll).
*   Integrasi tautan file dengan Google Drive sebagai media penyimpanan eksternal.
*   Fitur pencarian dan filter dokumen berdasarkan kategori.

### 3. Dashboard Admin
*   **Statistik Real-time:** Menampilkan jumlah total dokumen, pengguna terdaftar, dan pengguna yang belum terverifikasi.
*   **Kelola Akses Internal:** Admin dapat menambah atau mencabut hak akses bagi karyawan (Admin/Reviewer).
*   **Pengaturan Sistem:** Konfigurasi penyimpanan Google Drive dan folder tujuan.

---

## 📂 Struktur Proyek

```text
lazismu-repo/
├── prisma/
│   └── schema.prisma      # Definisi model database (User, Employee, Document, Setting)
├── src/
│   ├── app/
│   │   ├── admin/         # Halaman Dashboard & Kelola Akses (Client Side)
│   │   ├── api/           # Backend API Routes (Auth, Documents, Stats)
│   │   ├── register/      # Alur pendaftaran pengguna
│   │   ├── verify/        # Verifikasi kode OTP
│   │   └── layout.jsx     # Root layout aplikasi
│   ├── lib/
│   │   └── prisma.js      # Singleton Prisma Client
│   └── proxy.js           # Logika middleware untuk proteksi rute
├── .env                   # Variabel lingkungan (Database URL, dll)
└── tailwind.config.js     # Konfigurasi styling Tailwind CSS
```

---

## 🛠️ Cara Menjalankan Secara Lokal

### Prasyarat
*   Node.js (Versi 18 atau terbaru)
*   PostgreSQL (Bisa menggunakan layanan seperti Supabase atau Docker)

### Langkah-langkah

1.  **Clone Repositori:**
    ```bash
    git clone https://github.com/username/lazismu-repo.git
    cd lazismu-repo
    ```

2.  **Instal Dependensi:**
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

## 👨‍💻 Cara Berinteraksi

*   **Pengguna Baru:** Silahkan masuk ke halaman `/register`, isi data diri, dan lakukan verifikasi OTP yang dikirim ke email (simulasi OTP saat ini tersimpan di database).
*   **Admin Dashboard:** Akses halaman `/admin`. Jika belum login, sistem akan mengarahkan Anda kembali ke `/login`.
*   **Menambah Dokumen:** Melalui menu **Bank Data** di sidebar admin, Anda bisa memasukkan detail dokumen beserta link Google Drive-nya.

---
*Proyek ini dikembangkan untuk kebutuhan Repository internal Lazismu.*