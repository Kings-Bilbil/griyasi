import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Akun Admin Default
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi di file .env!");
  }
  if (adminPassword.length < 10) {
    throw new Error("ADMIN_PASSWORD minimal harus 10 karakter!");
  }
  
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Admin GriyaSI",
      passwordHash,
    },
  });

  // 2. Seed Baris Tunggal Heartbeat untuk Keep-Alive Aiven
  await prisma.systemHeartbeat.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      pingCount: 0,
    },
  });

  // 3. Seed Profil Beranda & Tentang Kami
  await prisma.siteProfile.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      brandName: "Griya SI Kost & Homestay",
      heroTitle: "Kost Campur Luas, Bersih, dan Tenang di Pontianak",
      heroSubtitle:
        "Hunian nyaman di lingkungan perumahan yang teduh dan strategis — dekat fasilitas publik, rumah sakit, perkantoran, dan GOR. Tersedia sewa harian (min. 3 hari), bulanan, dan tahunan.",
      heroImageUrl: "/images/kamarac.jpeg",
      heroCtaText: "Tanya Ketersediaan Kamar",
      aboutTitle: "Hunian Nyaman Seperti di Rumah Sendiri",
      aboutDescription:
        "Griya SI Kost & Homestay berlokasi di kompleks perumahan yang tenang, bersih, dan aman di pusat kota Pontianak. Cocok untuk mahasiswa, pekerja, maupun tamu homestay yang mencari kenyamanan maksimal.",
      aboutImageUrl: "/images/dapur.jpeg",
      highlights: [
        { icon: "ShieldCheck", title: "Aman & Tenang", description: "Berada di lingkungan kompleks perumahan yang tertib dan teduh." },
        { icon: "MapPin", title: "Lokasi Strategis", description: "200 m dari jalan raya, dekat RS, perkantoran, dan GOR." },
        { icon: "Home", title: "50 m dari Masjid", description: "Akses ibadah sangat dekat dengan lingkungan bersih." },
        { icon: "CalendarClock", title: "Sewa Fleksibel", description: "Melayani sewa harian (min. 3 hari), bulanan, hingga tahunan." },
      ],
    },
  });

  // 4. Seed Pengaturan Kontak & Footer
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      whatsappNumber: "6281345988234",
      waGeneralMessage: "Halo Ibu Nana', saya ingin menanyakan ketersediaan kamar di Griya SI Kost Pontianak.",
      waRoomTemplate: "Halo Ibu Nana', saya minat dengan Tipe Kamar [Nama Kamar] di Griya SI Kost. Apakah masih tersedia?",
      footerDescription: "Kost campur dan homestay yang luas, bersih, tenang, dan strategis di tengah kota Pontianak.",
      addressText: "Jl. M. Sohor Komp. Sumatera Indah No. 38, Pontianak",
      addressLandmark: "50 m dari Masjid • 200 m dari Jalan Raya",
      googleMapsUrl: "https://maps.google.com/?q=Jl.+M.+Sohor+Komp.+Sumatera+Indah+No.+38+Pontianak",
      surveyHours: "Setiap hari, 08.00 – 20.00 WIB",
      instagramUrl: "https://instagram.com/griya.si",
      copyrightText: "© 2026 Griya SI Kost & Homestay. All rights reserved.",
    },
  });

  // 5. Seed Fasilitas (Hanya jika tabel masih kosong)
  const facilityCount = await prisma.facility.count();
  if (facilityCount === 0) {
    await prisma.facility.createMany({
      data: [
        { name: "AC", iconKey: "Wind", scope: "KAMAR", sortOrder: 1 },
        { name: "Kipas Angin", iconKey: "Fan", scope: "KAMAR", sortOrder: 2 },
        { name: "Kasur & Lemari", iconKey: "BedDouble", scope: "KAMAR", sortOrder: 3 },
        { name: "Meja & Kursi", iconKey: "LampDesk", scope: "KAMAR", sortOrder: 4 },
        { name: "Kamar Mandi Dalam", iconKey: "Bath", scope: "KAMAR", sortOrder: 5 },
        { name: "Wi-Fi Cepat", iconKey: "Wifi", scope: "BERSAMA", sortOrder: 1 },
        { name: "Dapur Bersama", iconKey: "Utensils", scope: "BERSAMA", sortOrder: 2 },
        { name: "Area Parkir", iconKey: "Car", scope: "BERSAMA", sortOrder: 3 },
        { name: "Balkon Lantai 2", iconKey: "Sun", scope: "BERSAMA", sortOrder: 4 },
      ],
    });
  }

  // 6. Seed 2 Tipe Kamar Awal beserta Multi-Foto
  const roomCount = await prisma.room.count();
  if (roomCount === 0) {
    const allFacilities = await prisma.facility.findMany({ where: { scope: "KAMAR" } });
    const byName = (name: string) => allFacilities.find((f) => f.name === name)?.id;

    await prisma.room.create({
      data: {
        name: "Kamar Non-AC (Kipas Angin)",
        slug: "kamar-non-ac",
        roomSize: "3 x 4 m",
        priceMonthly: 700000,
        rentalTerms: "Terima sewa harian (min. 3 hari), bulanan, dan tahunan",
        description: "Kamar luas dan nyaman dengan sirkulasi udara baik serta kipas angin, cocok untuk pelajar dan pekerja.",
        sortOrder: 1,
        images: {
          create: [
            { imageUrl: "/images/kamarac.jpeg", altText: "Kamar Non-AC Griya SI", isCover: true, sortOrder: 1 },
            { imageUrl: "/images/toilet.jpeg", altText: "Kamar Mandi", isCover: false, sortOrder: 2 },
          ],
        },
        facilities: {
          create: ["Kipas Angin", "Kasur & Lemari", "Meja & Kursi", "Kamar Mandi Dalam"]
            .map((n) => byName(n))
            .filter((id): id is number => Boolean(id))
            .map((facilityId) => ({ facilityId })),
        },
      },
    });

    await prisma.room.create({
      data: {
        name: "Kamar AC",
        slug: "kamar-ac",
        roomSize: "3,5 x 4 m",
        priceMonthly: 1400000,
        rentalTerms: "Terima sewa harian (min. 3 hari), bulanan, dan tahunan",
        description: "Kamar luas ber-AC yang sejuk, bersih, dan tenang, dilengkapi perabot lengkap siap huni.",
        sortOrder: 2,
        images: {
          create: [
            { imageUrl: "/images/kamarac.jpeg", altText: "Kamar AC Griya SI", isCover: true, sortOrder: 1 },
            { imageUrl: "/images/toilet.jpeg", altText: "Kamar Mandi Dalam", isCover: false, sortOrder: 2 },
            { imageUrl: "/images/dapur.jpeg", altText: "Akses Dapur Bersama", isCover: false, sortOrder: 3 },
          ],
        },
        facilities: {
          create: ["AC", "Kasur & Lemari", "Meja & Kursi", "Kamar Mandi Dalam"]
            .map((n) => byName(n))
            .filter((id): id is number => Boolean(id))
            .map((facilityId) => ({ facilityId })),
        },
      },
    });
  }

  // 7. Seed Ulasan Penghuni Awal
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        { authorName: "Rina", authorRole: "Mahasiswi", rating: 5, content: "Kamarnya luas dan bersih banget, lingkungannya tenang jadi enak buat belajar dan istirahat.", sortOrder: 1 },
        { authorName: "Budi", authorRole: "Karyawan Swasta", rating: 5, content: "Lokasi strategis di tengah kota Pontianak, dekat ke mana-mana dan ibu kost-nya ramah sekali.", sortOrder: 2 },
        { authorName: "Dina", authorRole: "Tamu Homestay", rating: 5, content: "Menginap beberapa hari di sini sangat nyaman, dapur bersama rapi dan suasana kompleks teduh.", sortOrder: 3 },
      ],
    });
  }

    console.log("Semua data awal GriyaSI berhasil di-seed!");
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });