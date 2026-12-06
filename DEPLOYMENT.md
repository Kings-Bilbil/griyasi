# Panduan Deployment — Griya SI Kost & Homestay

Proyek ini menggunakan **1 skema MySQL tunggal (Prisma ORM)** dan **autentikasi mandiri (JWT `HttpOnly` cookie)** sehingga dapat di-deploy ke **Vercel + Aiven (Demo)** maupun **Hostinger Shared Hosting (Produksi)** tanpa mengubah kode.

---

## 1. Deploy Demo (Vercel + Aiven MySQL)

1. Push repository ke GitHub (**disarankan Private Repository**). Pastikan file `.env` tidak ikut ter-push (sudah tercantum di `.gitignore`).
2. Buka **Vercel** → **Add New Project** → pilih repository `griyasi`.
3. Tambahkan **Environment Variables** di pengaturan proyek Vercel:
   - `DATABASE_URL` → Connection string MySQL Aiven (`...?sslaccept=accept_invalid_certs`)
   - `AUTH_SECRET` → String acak 64 karakter hex
   - `CRON_SECRET` → String acak 64 karakter hex
   - `STORAGE_DRIVER` → `local`
   - `NEXT_PUBLIC_SITE_URL` → `https://domain-demo-kamu.vercel.app`
   - `ALLOW_SEARCH_INDEX` → `false` *(atau `true` jika ingin menguji indeks Google di demo, lalu ubah ke `false` saat sudah pindah ke domain produksi)*
4. Klik **Deploy**.
5. **Keep-Alive Aiven Otomatis:**
   - File `vercel.json` otomatis mendaftarkan **Vercel Cron Job** yang memanggil `GET /api/cron/keep-alive` setiap hari pukul 00:00 UTC dengan header `Authorization: Bearer <CRON_SECRET>`.
   - Jika ingin interval lebih rapat (mis. setiap 6 jam), daftarkan URL `https://domain-demo.vercel.app/api/cron/keep-alive` di `cron-job.org` dengan menambahkan custom header `Authorization: Bearer <CRON_SECRET>`.

> **Catatan Upload Foto di Vercel (Demo):**
> Karena filesystem serverless Vercel bersifat sementara (*ephemeral*), foto baru yang diunggah lewat CMS pada mode demo Vercel tidak disimpan permanen di disk Vercel. Saat naik ke **Hostinger Shared Hosting**, penyimpanan ke folder `uploads/` akan 100% permanen.

---

## 2. Deploy Produksi (Hostinger Shared Hosting — Node.js + MySQL)

1. **Buat Database MySQL di hPanel Hostinger:**
   - Masuk ke **Databases → Management**, buat database baru beserta user & password-nya.
2. **Siapkan Aplikasi Node.js di hPanel Hostinger:**
   - Pilih menu **Websites → Node.js** (atau melalui Git deployment / upload source code tanpa `node_modules` & `.next`).
   - Pastikan versi **Node.js ≥ 20 LTS**.
3. **Buat File `.env` di Server Hostinger:**
   ```env
   DATABASE_URL="mysql://USER_HOSTINGER:PASSWORD_HOSTINGER@localhost:3306/NAMA_DB_HOSTINGER"
   AUTH_SECRET="string-acak-baru-64-karakter-khusus-produksi"
   CRON_SECRET="string-acak-baru-64-karakter-khusus-produksi"
   STORAGE_DRIVER="local"
   NEXT_PUBLIC_SITE_URL="https://domain-produksi-kamu.com"
   ALLOW_SEARCH_INDEX="true"
   ADMIN_EMAIL="email-admin-produksi@griyasi.com"
   ADMIN_PASSWORD="PasswordKuatProduksi!2026"
   ```
4. **Jalankan Perintah Inisialisasi & Build via SSH Hostinger:**
   ```bash
   npm ci
   npx prisma generate
   npx prisma db push
   npx tsx prisma/seed.ts
   npm run build
   ```
5. **Jalankan Aplikasi:**
   - Start aplikasi Node.js (`npm run start`) melalui panel Node.js Hostinger dan arahkan custom domain ke aplikasi tersebut.
   - Aktifkan **SSL (HTTPS)** di hPanel Hostinger agar cookie `Secure` dan header `HSTS` bekerja penuh.
