# Dokumentasi Sistem — Griya SI Kost dan Homestay

Dokumen ini berisi catatan teknis lengkap, daftar *tech stack*, arsitektur sistem, struktur database, serta panduan instalasi dan pengujian untuk aplikasi web **Griya SI Kost dan Homestay**.

---

## 1. Deskripsi Singkat Aplikasi

**Griya SI Kost dan Homestay** adalah aplikasi web *full-stack* yang terdiri dari dua bagian utama dalam satu proyek terintegrasi (dapat diakses secara daring pada domain produksi **`https://griyasi.my.id`**):

1. **Website Profil Publik (`/`)** — Menampilkan profil kost & homestay, keunggulan utama, daftar tipe kamar beserta pop-up detail & galeri foto, peraturan kost interaktif per kategori, ulasan penghuni, informasi lokasi/landmark, serta tombol integrasi langsung ke WhatsApp.
2. **Panel CMS Admin (`/admin`)** — Sistem manajemen konten terproteksi autentikasi agar pengelola dapat memperbarui konten beranda, menambah/mengubah tipe kamar beserta fasilitas & multi-foto (dilengkapi *cropper* rasio otomatis), mengatur urutan & isi peraturan kost, mengelola ulasan penghuni, memperbarui kontak/footer, serta mengganti password admin secara mandiri.

---

## 2. Tech Stack Lengkap

### A. Framework, Bahasa & Runtime
| Teknologi | Versi | Peran dalam Sistem |
| --- | --- | --- |
| **Next.js** | `16.4.6` | Framework *full-stack* React menggunakan **App Router**, **Server Components**, **Server Actions**, **API Route Handlers**, **Proxy (`src/proxy.ts`)**, dan bundler **Turbopack**. |
| **React & React DOM** | `19.3.0` | Pustaka antarmuka pengguna (UI) interaktif di sisi klien dan server. |
| **TypeScript** | `^5` | *Static type-checking* untuk menjaga keamanan tipe data di frontend, backend, validasi, dan ORM. |
| **Node.js** | `>= 20 LTS` *(diuji pada v24.11.1)* | Runtime server JavaScript untuk menjalankan Next.js dan Prisma. |

### B. Antarmuka Pengguna (UI) & Styling
| Teknologi | Versi | Peran dalam Sistem |
| --- | --- | --- |
| **Tailwind CSS** | `4.3.3` | Utility-first CSS framework (terintegrasi melalui `@tailwindcss/turbopack` `4.3.3`). |
| **Lucide React** | `^1.85.0` | Pustaka ikon vektor ringan untuk navigasi CMS, kontrol modal, dan elemen antarmuka. |
| **Google Fonts (`next/font/google`)** | Bawaan Next.js | Optimasi pemuatan tipografi **Afacad**, **Afacad Flux**, dan **Plus Jakarta Sans**. |

### C. Database & ORM
| Teknologi | Versi | Peran dalam Sistem |
| --- | --- | --- |
| **MySQL** | `8.0+` *(kompatibel MySQL lokal XAMPP/Laragon & Aiven Cloud MySQL)* | Relational Database Management System (RDBMS) utama untuk menyimpan seluruh konten, autentikasi, rate limit, dan berkas media gambar. |
| **Prisma ORM (`prisma` & `@prisma/client`)** | `^6.19.3` | Pemodelan skema database (`prisma/schema.prisma`), sinkronisasi skema (`prisma db push`), query terstruktur, serta transaksi atomik (`prisma.$transaction`). |
| **tsx** | `^4.23.15` | Menjalankan skrip seeding database berbahasa TypeScript (`prisma/seed.ts`). |
| **dotenv** | `^18.0.10` | Memuat variabel lingkungan (`.env`) pada proses CLI/seeding dan konfigurasi Prisma. |

### D. Autentikasi, Validasi & Keamanan
| Teknologi | Versi | Peran dalam Sistem |
| --- | --- | --- |
| **jose** | `^6.2.19` | Penandatanganan dan verifikasi **JWT (HS256)** untuk sesi login Admin pada cookie `HttpOnly` (`griyasi_admin_session`, masa berlaku 24 jam). |
| **bcryptjs** | `^3.0.3` | Hashing password admin menggunakan algoritma bcrypt (*cost factor* 12). |
| **Zod** | `^4.6.7` | Validasi ketat seluruh input form CMS, kredensial autentikasi, URL gambar (`https://` / path lokal aman), dan payload API. |

### E. Kualitas Kode & Tooling
| Teknologi | Versi | Peran dalam Sistem |
| --- | --- | --- |
| **ESLint & eslint-config-next** | `^9` / `16.4.6` | Linting standar Next.js Core Web Vitals & TypeScript. |

---

## 3. Arsitektur & Fitur Utama

### A. Halaman Publik (`/`)
- **Intro Splash & Scroll Reveal**: Animasi pembuka logo dan transisi kemunculan elemen yang halus saat halaman digulir (menghormati `prefers-reduced-motion`).
- **Navbar Responsif**: Indikator menu aktif yang bergerak mengikuti posisi guliran, penguncian status saat klik navigasi, serta menu hamburger beranimasi untuk perangkat seluler.
- **Beranda (Hero)**: Judul, tagline, foto utama, tombol CTA menuju daftar kamar, serta badge rating Google yang dapat ditampilkan/disembunyikan lewat CMS.
- **Tentang Kami**: Deskripsi profil kost dan 4 kartu keunggulan (tampilan *fanned deck* di desktop, grid 2×2 di tablet, dan *swipeable carousel* interaktif di mobile).
- **Tipe Kamar & Pop-up Detail**: Menampilkan kamar aktif, harga sewa (harian/bulanan/tahunan), fasilitas kamar & fasilitas bersama, galeri multi-foto, serta tombol tanya ketersediaan via WhatsApp dengan template pesan otomatis per kamar.
- **Peraturan Kost**: Daftar aturan dikelompokkan per kategori dalam kartu accordion interaktif berwarna.
- **Ulasan Penghuni**: Menampilkan testimoni penghuni terpublikasi beserta rating.
- **Footer & SEO**: Alamat lengkap, daftar landmark sekitar, tautan Google Maps, jam survei, Instagram, tombol WhatsApp mengambang, halaman `not-found.tsx` & `error.tsx` kustom, `robots.ts`, `sitemap.ts`, OpenGraph/Twitter Card, dan structured data **JSON-LD (`LodgingBusiness`)**.

### B. Panel CMS Admin (`/admin/*`)
| Rute | Fungsi |
| --- | --- |
| `/admin/login` | Halaman login admin dengan proteksi *rate limiting* dan CSRF. |
| `/admin/beranda` | Mengubah nama brand, teks/foto Hero (dengan modal *crop*), toggle & angka rating Google, serta teks & 4 kartu keunggulan *Tentang Kami*. |
| `/admin/kamar` | CRUD tipe kamar, atur tarif, pilih fasilitas kamar, status aktif/nonaktif, serta unggah & kelola hingga 20 foto per kamar (foto sampul 2:1 & foto detail ~1:1 terpisah). |
| `/admin/peraturan` | CRUD kategori peraturan, CRUD butir aturan, serta ubah urutan kategori dan butir aturan secara atomik. |
| `/admin/ulasan` | CRUD ulasan penghuni, rating bintang (1–5), sumber ulasan, dan status publikasi. |
| `/admin/kontak` | Pengaturan nomor WhatsApp, template pesan umum & per kamar, deskripsi footer, alamat, landmark sekitar, tautan Google Maps, jam survei, Instagram, dan teks hak cipta. |
| `/admin/ganti-password` | Perubahan password admin dengan validasi password lama dan revokasi otomatis semua sesi lama (`token_version`). |

### C. API Endpoints (`/api/*`)
| Endpoint | Metode | Fungsi |
| --- | --- | --- |
| `/api/auth/login` | `POST` | Autentikasi admin, cek *rate limit*, verifikasi bcrypt, dan terbitkan cookie sesi JWT `HttpOnly`. |
| `/api/auth/logout` | `POST` | Menghapus cookie sesi sekaligus menaikkan `token_version` di database agar JWT lama langsung tidak berlaku di sisi server. |
| `/api/auth/change-password` | `POST` | Mengganti password admin dengan *rate limit* dan proteksi konflik *token_version* atomik. |
| `/api/auth/session-expired` | `GET` | Membersihkan cookie kedaluwarsa (terproteksi cek same-origin) dan mengarahkan ke halaman login. |
| `/api/media/upload` | `POST` | Unggah foto khusus admin (maks. 4 MB, validasi *magic bytes* JPG/PNG/WEBP, *rate limit* 30 unggahan/15 menit) dan simpan ke tabel MySQL `media_files`. |
| `/api/media/[filename]` | `GET` | Menyajikan foto dari MySQL `media_files` dengan validasi nama berkas UUID ketat (*anti path-traversal*), header cache panjang, dan `Content-Security-Policy: default-src 'none'; sandbox`. |
| `/api/cron/keep-alive` | `GET` | Endpoint terproteksi `Bearer CRON_SECRET` untuk *heartbeat* database, pembersihan catatan *rate limit* kedaluwarsa, serta pembersihan file media yatim (*orphan*) > 24 jam. |

---

## 4. Struktur Database (13 Tabel MySQL)

Skema lengkap didefinisikan pada `prisma/schema.prisma`. Berikut ringkasan ke-13 tabel yang digunakan:

| No | Nama Tabel | Model Prisma | Deskripsi |
| --- | --- | --- | --- |
| 1 | `admins` | `Admin` | Data akun admin (`email`, `name`, `password_hash`, `token_version`). |
| 2 | `site_profile` | `SiteProfile` | Baris tunggal (`id = 1`) konten Beranda, Hero, Rating Google, dan Tentang Kami (termasuk JSON `highlights`). |
| 3 | `site_settings` | `SiteSettings` | Baris tunggal (`id = 1`) pengaturan WhatsApp, alamat, landmark, Google Maps, jam survei, Instagram, dan footer. |
| 4 | `rooms` | `Room` | Data tipe kamar (`name`, `slug`, ukuran, tarif bulanan/harian/tahunan, deskripsi, urutan, status aktif). |
| 5 | `room_images` | `RoomImage` | Galeri multi-foto per kamar (`image_url` sampul & `detail_image_url` detail, `is_cover`, `sort_order`). Relasi *cascade* ke `rooms`. |
| 6 | `facilities` | `Facility` | Master daftar fasilitas dengan cakupan `KAMAR` atau `BERSAMA`. |
| 7 | `room_facilities` | `RoomFacility` | Tabel relasi *many-to-many* antara `rooms` dan `facilities`. |
| 8 | `rule_categories` | `RuleCategory` | Kategori peraturan kost (`name`, `short_desc`, `color_key`, `sort_order`). |
| 9 | `rule_items` | `RuleItem` | Daftar poin aturan pada tiap kategori. Relasi *cascade* ke `rule_categories`. |
| 10 | `testimonials` | `Testimonial` | Daftar ulasan penghuni/tamu (`author_name`, `author_role`, `source`, `rating`, `content`, `is_published`). |
| 11 | `media_files` | `MediaFile` | Penyimpanan biner foto unggahan CMS (`MEDIUMBLOB`, `mime_type`, `size`) agar portabel lintas server tanpa bergantung pada penyimpanan disk lokal. |
| 12 | `login_rate_limits` | `LoginRateLimit` | Pencatatan pembatasan percobaan login, ganti password, dan unggah foto (*anti brute-force*). |
| 13 | `system_heartbeat` | `SystemHeartbeat` | Pencatatan ping berkala dari endpoint `/api/cron/keep-alive`. |

---

## 5. Struktur Direktori Proyek

```text
GriyaSI/
├── prisma/
│   ├── schema.prisma            # Definisi skema 13 tabel MySQL (Prisma ORM)
│   └── seed.ts                  # Skrip pengisian data awal (admin, profil, kamar, fasilitas, ulasan, peraturan)
├── public/
│   ├── figma/                   # Aset ilustrasi, logo, dan ikon SVG/PNG antarmuka
│   └── images/                  # Aset gambar default kamar/fasilitas untuk seed & fallback
├── src/
│   ├── proxy.ts                 # Guard rute Next.js 16 untuk seluruh path /admin/*
│   ├── app/
│   │   ├── favicon.ico          # Ikon tab browser (logo Griya SI Kost)
│   │   ├── icon.png             # Ikon PNG resolusi tinggi (192×192)
│   │   ├── apple-icon.png       # Ikon bookmark/iOS Safari (180×180)
│   │   ├── page.tsx             # Halaman utama publik (SSR + cache ter-tag + JSON-LD)
│   │   ├── layout.tsx           # Root layout, Google Fonts, & metadata SEO global
│   │   ├── globals.css          # Konfigurasi Tailwind CSS v4 & animasi kustom
│   │   ├── not-found.tsx        # Halaman 404 kustom
│   │   ├── error.tsx            # Error boundary global kustom
│   │   ├── robots.ts            # Generator robots.txt dinamis
│   │   ├── sitemap.ts           # Generator sitemap.xml dinamis
│   │   ├── admin/               # Halaman Login & seluruh modul CMS Admin (+ Server Actions)
│   │   └── api/                 # API routes (auth, media upload/serve, cron keep-alive)
│   ├── components/
│   │   ├── public/              # Komponen halaman publik (Navbar, Hero, About, Rooms, Rules, Testimonials, Footer, dll.)
│   │   └── admin/               # Komponen CMS (AdminShell, ImageUploadField, MultiImageUploader, ImageCropModal, Modal & Toast)
│   └── lib/
│       ├── prisma.ts            # Singleton instance PrismaClient
│       ├── media-cache.ts       # Cache RAM LRU (maks. 32 MB) & deduplikasi request media
│       ├── auth.ts              # JWT HS256 (jose), cookie HttpOnly, & validasi token_version
│       ├── cms-cache.ts         # Caching query database dengan unstable_cache & cache tags
│       ├── rules-repo.ts        # Helper query terstruktur kategori & butir peraturan
│       ├── seo.ts               # Helper URL situs, saklar indexing, & serialisasi JSON-LD aman
│       ├── security/            # Validasi magic bytes gambar, proteksi origin/CSRF, & rate limiter DB
│       ├── utils/               # Helper pemformatan Rupiah & tautan WhatsApp
│       └── validations/         # Skema validasi Zod untuk seluruh input aplikasi
├── .env.example                 # Template variabel lingkungan (tanpa kredensial rahasia)
├── Dockerfile                   # Multi-stage Docker build (Node 22 + OpenSSL + Next.js standalone)
├── .dockerignore                # Daftar pengecualian build context Docker
├── next.config.ts               # Konfigurasi Next.js, Turbopack, & HTTP Security Headers
├── prisma.config.ts             # Konfigurasi Prisma CLI
├── tsconfig.json                # Konfigurasi TypeScript
├── eslint.config.mjs            # Konfigurasi ESLint
├── package.json                 # Daftar dependensi & skrip npm
└── package-lock.json            # Lockfile versi dependensi
```

---

## 6. Panduan Instalasi & Menjalankan Sistem (Lokal)

### Prasyarat Lingkungan
1. **Node.js versi 20 LTS atau lebih baru** (termasuk `npm`).
2. **MySQL Server 8.0+** (dapat menggunakan XAMPP, Laragon, MAMP, Docker, atau MySQL Workbench).

### Langkah 1 — Instalasi Dependensi
Buka terminal di direktori utama proyek, lalu jalankan:

```bash
npm install
```

> Perintah ini otomatis menjalankan `prisma generate` melalui skrip `postinstall` di `package.json`.

### Langkah 2 — Konfigurasi File `.env`
Salin `.env.example` menjadi file `.env` di direktori utama proyek, lalu sesuaikan dengan kredensial MySQL lokal Anda. Contoh konfigurasi untuk MySQL lokal (misalnya XAMPP/Laragon dengan database bernama `griyasi`):

```env
DATABASE_URL="mysql://root:@localhost:3306/griyasi"
AUTH_SECRET="ganti_dengan_string_acak_minimal_32_karakter_contoh_1234567890abcdef"
CRON_SECRET="ganti_dengan_string_acak_untuk_cron_1234567890abcdef"
STORAGE_DRIVER="local"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ALLOW_SEARCH_INDEX="false"
ADMIN_EMAIL="admin@griyasi.local"
ADMIN_PASSWORD="PasswordAdmin123!"
```

> **Catatan:**
> - Buat database kosong bernama `griyasi` terlebih dahulu di phpMyAdmin / MySQL Client.
> - `AUTH_SECRET` **wajib minimal 32 karakter**. Dapat di-generate lewat terminal:
>   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
> - `ADMIN_PASSWORD` **wajib minimal 10 karakter** (hanya digunakan saat menjalankan `seed.ts`).

### Langkah 3 — Menyiapkan Database (Pilih Salah Satu Cara)

#### Cara A: Import File Database `.sql` yang Dikumpulkan *(Disarankan jika ingin data sama persis dengan versi pengumpulan)*
1. Buka **phpMyAdmin** / **MySQL Workbench** / CLI MySQL.
2. Buat database baru bernama `griyasi` (collation `utf8mb4_unicode_ci`).
3. Import file `database/griyasi_database.sql` yang disertakan dalam arsip pengumpulan ke dalam database `griyasi`.
   - *Tips:* Jika phpMyAdmin lokal membatasi ukuran unggah di bawah 6 MB, jalankan import melalui terminal/CLI: `mysql -u root griyasi < database/griyasi_database.sql` (atau gunakan **Cara B** di bawah).
4. Pastikan `DATABASE_URL` di `.env` mengarah ke database `griyasi` tersebut.
5. Akun Admin siap pakai yang sudah tersedia di dalam `database/griyasi_database.sql`:
   - **Email:** `admin@griyasi.local`
   - **Password:** `PasswordAdmin123!`
   *(Atau jalankan `npx tsx prisma/seed.ts` jika ingin menambahkan akun admin lain sesuai `.env`.)*

#### Cara B: Generate Skema & Data Awal Otomatis via Prisma *(Tanpa File `.sql`)*
Jika ingin membangun struktur tabel dan data awal bersih dari awal:

```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### Langkah 4 — Menjalankan Aplikasi

Untuk menjalankan server pengembangan (*development mode*):

```bash
npm run dev
```

Atau untuk menguji *production build*:

```bash
npm run build
npm run start
```

Setelah server berjalan, buka browser dan akses:
- **Website Profil Publik:** `http://localhost:3000`
- **Panel CMS Admin:** `http://localhost:3000/admin/login`

---

## 7. Catatan Penting Teknis & Keamanan

1. **Penyimpanan Media Terpusat di Database (`media_files`) & Cache RAM Server**:
   Foto yang diunggah melalui CMS dikompres otomatis oleh cropper (WebP transparan untuk beranda & JPEG teroptimasi untuk foto kamar), disimpan permanen sebagai `MEDIUMBLOB` di tabel `media_files`, dan disajikan melalui `/api/media/[filename]` dengan **LRU cache memori server (maks. 32 MB)** serta *prefetch* foto detail kamar agar tampilan tetap instan di lingkungan container maupun *serverless*.
   - **Catatan saat mengekspor database ke `.sql`**: Gunakan opsi `--hex-blob` bila mengekspor via `mysqldump` (atau ekspor standar phpMyAdmin yang otomatis mengkodekan BLOB dalam format hex) agar data biner foto pada tabel `media_files` tidak korup saat di-import ulang.
2. **Keamanan Berlapis (*Defense in Depth*)**:
   - **Proteksi Rute**: `src/proxy.ts` (konvensi middleware Next.js 16) menyaring seluruh akses ke `/admin/*`, didukung verifikasi ulang sesi terhadap database (`token_version`) pada Server Layout, Server Actions, dan API Routes.
   - **Revokasi Sesi**: Logout maupun ganti password langsung menaikkan `token_version` di tabel `admins`, sehingga token JWT lama langsung ditolak meski belum melewati masa berlaku 24 jam.
   - **Anti Brute-Force & CSRF**: Pembatasan percobaan berbasis database (`login_rate_limits`) untuk login, ganti password, dan unggah foto, serta pengecekan *same-origin* (`src/lib/security/origin.ts`).
   - **Validasi File Unggahan**: Tidak hanya mengecek ekstensi/MIME, melainkan memverifikasi *magic bytes* asli (JPG, PNG 8-byte signature, dan WEBP RIFF header) dengan batas maksimal 4 MB.
   - **Security Headers**: Dikonfigurasi di `next.config.ts` meliputi `Content-Security-Policy`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, serta `Cache-Control: no-store` untuk area `/admin/*` dan `/api/auth/*`.
3. **Catatan Khusus Windows saat Menjalankan Prisma**:
   Hentikan terlebih dahulu proses `npm run dev` sebelum menjalankan `npx prisma generate` ulang di Windows agar tidak terjadi *file lock* (`EPERM`) pada binary engine Prisma di `node_modules`.
