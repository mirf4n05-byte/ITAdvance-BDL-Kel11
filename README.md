# ITAdvance — Platform Pembelajaran IT & Pemetaan Kesiapan Karier

**ITAdvance** adalah aplikasi web terintegrasi yang dirancang untuk membantu mahasiswa bidang teknologi informasi dalam membangun konsistensi belajar harian, mengelola jadwal kurikulum terstruktur, memantau *career roadmap*, serta menyusun Curriculum Vitae (CV) secara otomatis berdasarkan progres kompetensi yang telah diselesaikan.

---

## Daftar Isi
- [Fitur Utama](#fitur-utama)
- [Arsitektur & Tech Stack](#arsitektur--tech-stack)
- [Struktur Direktori](#struktur-direktori)
- [Ringkasan Endpoint API](#ringkasan-endpoint-api)
- [Panduan Instalasi Lokal](#panduan-instalasi-lokal)
- [Tim Pengembang](#tim-pengembang)
- [Lisensi](#lisensi)

---

## Fitur Utama

1. **Autentikasi & Manajemen Profil**
   - Registrasi akun dan login aman berbasis **JSON Web Token (JWT)**.
   - Pengaturan preferensi bidang minat karier (seperti *Web Development*, *Data Science*, *Mobile Development*, dan lainnya) yang menyesuaikan rekomendasi materi serta *career roadmap*.

2. **Dashboard Konsistensi Belajar**
   - **Daily Check-in & Streak:** Pelacakan kehadiran belajar harian beruntun untuk menjaga ritme dan motivasi belajar mahasiswa.
   - **Pengingat Belajar Harian:** Manajemen jadwal pengingat waktu belajar mandiri.

3. **Jadwal & Ruang Belajar Interaktif (`/materi/:id`)**
   - Pengelolaan jadwal belajar yang terhubung langsung dengan katalog materi terstruktur.
   - Halaman **Ruang Belajar** memuat tujuan pembelajaran, ringkasan konsep, contoh kode praktis, tantangan latihan, serta tombol penanda penyelesaian materi (`SELESAI`).

4. **Career Roadmap & Portofolio**
   - *Checklist* kesiapan karier interaktif lengkap dengan indikator persentase progres kesiapan kerja.
   - Penyimpanan tautan profil profesional (LinkedIn/GitHub) dan ringkasan pencapaian belajar.

5. **Generator CV Otomatis (`/cv`)**
   - Penyusunan CV siap cetak/ekspor ke format **PDF** secara instan melalui browser.
   - Menarik data identitas pengguna, minat bidang karier, dan daftar kompetensi dari materi berstatus `SELESAI` secara otomatis dengan pratinjau langsung (*live preview*).

---

## Arsitektur & Tech Stack

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, React Router, Bootstrap 5, Axios | Antarmuka SPA responsif dengan proteksi rute berbasis token |
| **Backend** | Node.js, Express.js, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv` | RESTful API server dan manajemen autentikasi |
| **Database** | Oracle Database Express Edition (XE), `node-oracledb` | Penyimpanan relasional untuk data pengguna, jadwal, materi, check-in, dan progres karier |

---

## Struktur Direktori

```text
ITAdvance-BDL/
├── Backend/
│   ├── server.js           # Entry point REST API & konfigurasi pool Oracle DB
│   └── package.json        # Dependensi Backend
├── Frontend/
│   ├── src/
│   │   ├── api/            # Konfigurasi HTTP client (Axios)
│   │   ├── components/     # Komponen UI reusable (Navbar, ProtectedRoute, dll.)
│   │   ├── pages/          # Halaman utama (Login, Register, Dashboard, Schedule, MateriDetail, Career, Cv, Preference)
│   │   ├── App.jsx         # Definisi routing aplikasi
│   │   └── main.jsx        # Entry point React
│   ├── .env.example        # Contoh konfigurasi environment Frontend
│   └── package.json        # Dependensi Frontend
├── .env.example            # Contoh konfigurasi environment Backend & Oracle DB
├── API_CONTRACT.md         # Dokumentasi spesifikasi kontrak REST API
├── LICENSE                 # Lisensi proyek (MIT License)
└── README.md               # Dokumentasi utama proyek
```

---

## Ringkasan Endpoint API

Dokumentasi spesifikasi *request* dan *response* lengkap tersedia pada berkas [`API_CONTRACT.md`](./API_CONTRACT.md). Secara garis besar, layanan REST API mencakup:

- **Autentikasi:** `POST /api/auth/register`, `POST /api/auth/login`
- **Profil & Preferensi:** `GET /api/profil`, `PUT /api/profil`
- **Check-in & Pengingat:** `GET /api/checkin`, `POST /api/checkin`, `GET /api/pengingat`, `POST /api/pengingat`, `DELETE /api/pengingat/:id`
- **Jadwal & Materi:** `GET /api/jadwal`, `POST /api/jadwal`, `PUT /api/jadwal/:id`, `DELETE /api/jadwal/:id`
- **Karier:** `GET /api/karier`, `PUT /api/karier/checklist/:id`, `PUT /api/karier/linkedin`

---

## Panduan Instalasi Lokal

### 1. Prasyarat Sistem
- **Node.js** versi 18 atau lebih baru
- **Oracle Database XE** (21c atau terbaru) yang sudah aktif beserta skema tabel proyek

### 2. Konfigurasi & Menjalankan Backend
1. Clone repository ini ke komputer lokal:
   ```bash
   git clone [https://github.com/mirf4n05-byte/ITAdvance-BDL.git](https://github.com/mirf4n05-byte/ITAdvance-BDL.git)
   cd ITAdvance-BDL
   ```
2. Salin berkas `.env.example` menjadi `.env` di direktori utama (`ITAdvance-BDL/.env`), lalu sesuaikan konfigurasi database Oracle dan kunci JWT:
   ```env
   PORT=5000
   DB_USER=nama_user_oracle
   DB_PASSWORD=password_oracle
   DB_CONNECT_STRING=localhost:1521/XEPDB1
   JWT_SECRET=kunci_rahasia_jwt_anda
   ```
3. Masuk ke folder `Backend`, install dependensi, dan jalankan server:
   ```bash
   cd Backend
   npm install
   node server.js
   ```
   Server API akan aktif di `http://localhost:5000`.

### 3. Konfigurasi & Menjalankan Frontend
1. Buka terminal baru, masuk ke folder `Frontend`, dan salin `.env.example` menjadi `.env` (opsional, default mengarah ke `http://localhost:5000`):
   ```bash
   cd Frontend
   npm install
   ```
2. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
3. Buka browser dan akses **`http://localhost:5173`**.

---

## Tim Pengembang

- **Muhammad Irfan** ([@mirf4n05-byte](https://github.com/mirf4n05-byte)) — Backend Development & Oracle Database Architecture
- **Junita** ([@Junita-76](https://github.com/Junita-76)) — Frontend Development & UI/UX Implementation
- **Fitri Br Manik** ([@FitriBrManik](https://github.com/FitriBrManik)) — API Documentation & System Analysis

---

## Lisensi

Proyek ini didistribusikan di bawah lisensi **MIT License**. Lihat berkas [`LICENSE`](./LICENSE) untuk informasi selengkapnya.
