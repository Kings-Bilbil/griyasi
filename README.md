# Griya SI Kost dan Homestay

Aplikasi web *full-stack* profil **Griya SI Kost dan Homestay (Pontianak)** lengkap dengan panel **CMS Admin** terintegrasi, dibangun menggunakan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM**, dan **MySQL**.

## Fitur Utama
- **Halaman Publik (`/`)**: Profil kost & keunggulan, daftar tipe kamar & pop-up galeri detail, peraturan kost interaktif per kategori, ulasan penghuni, lokasi & landmark sekitar, integrasi WhatsApp, serta SEO (OpenGraph, JSON-LD `LodgingBusiness`, `sitemap.xml`, `robots.txt`).
- **Panel CMS Admin (`/admin`)**: Autentikasi JWT `HttpOnly` dengan revokasi sesi (`token_version`), kelola Beranda & Tentang Kami, CRUD Tipe Kamar + multi-foto & *cropper*, CRUD Peraturan Kost dengan pengaturan urutan, CRUD Ulasan Penghuni, pengaturan Kontak & Footer, serta Ganti Password.
- **Penyimpanan Media Persisten**: Foto unggahan CMS divalidasi (*magic bytes*, maks. 4 MB) dan disimpan langsung ke tabel MySQL `media_files`.

## Dokumentasi Lengkap
- **Catatan Sistem, Tech Stack, Struktur Database & Panduan Instalasi Lokal**: lihat [DOKUMENTASI_SISTEM.md](./DOKUMENTASI_SISTEM.md)

## Menjalankan Secara Singkat (Lokal)

```bash
npm install
# Salin .env.example menjadi .env dan sesuaikan koneksi MySQL lokal
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Akses aplikasi di `http://localhost:3000` dan panel admin di `http://localhost:3000/admin/login`.
