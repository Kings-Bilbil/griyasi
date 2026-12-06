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

  // 3. Seed Profil Beranda & Tentang Kami (Identik Figma)
  await prisma.siteProfile.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      brandName: "Griya SI Kost dan Homestay",
      heroTitle: "Kost Bersih,\nAman, dan Nyaman.",
      heroSubtitle:
        "Kost campur strategis di tengah kota. Dekat dengan pusat kuliner, Rumah Sakit, GOR, dan masjid.",
      heroImageUrl: "/figma/hero-room.png",
      heroCtaText: "Tanya Ketersediaan Kamar",
      aboutTitle: "Tentang Kami",
      aboutDescription:
        "Kost campur untuk putra atau putri yang terletak di tengah kota. Dekat dengan fasilitas umum seperti GOR, Polres, masjid, rumah sakit, dan pusat kuliner.",
      aboutImageUrl: "/figma/hero-kitchen.png",
      highlights: [
        { icon: "Clock", title: "Akses 24 jam", description: "Keluar masuk kapan saja" },
        { icon: "Zap", title: "Listrik termasuk", description: "Harga sudah termasuk listrik" },
        { icon: "Users", title: "Boleh pasutri", description: "Maksimal 2 orang per kamar" },
        { icon: "MapPin", title: "Lokasi strategis", description: "Dekat GOR, Polres, masjid, rumah sakit, kuliner" },
      ],
    },
  });

  const defaultAboutGallery = [
    "/figma/tentang-kamar.png",
    "/figma/tentang-km.png",
    "/figma/tentang-dapur.png",
  ];
  await prisma.$executeRaw`
    UPDATE site_profile
    SET about_gallery = COALESCE(about_gallery, CAST(${JSON.stringify(defaultAboutGallery)} AS JSON))
    WHERE id = 1
  `;

  // 4. Seed Pengaturan Kontak & Footer (Identik Figma)
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      whatsappNumber: "6281345988234",
      waGeneralMessage:
        "Halo Ibu Nana', saya ingin menanyakan ketersediaan kamar di Griya SI Kost Pontianak.",
      waRoomTemplate:
        "Halo Ibu Nana', saya minat dengan Tipe Kamar [Nama Kamar] di Griya SI Kost. Apakah masih tersedia?",
      footerDescription:
        "Kost campur dan homestay yang luas, bersih, tenang, dan strategis di tengah kota Pontianak.",
      addressText:
        "Jl. M. Sohor, Komp. Sumatera Indah No. 38, Akcaya, Pontianak Selatan, Kota Pontianak, Kalimantan Barat.",
      addressLandmark:
        "Universitas Terbuka Pontianak | 293 m\nPGSD FKIP Untan (Kampus 2) | 411 m\nMama Market | 480 m\nRS Bhayangkara | ± 850 m",
      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Griya+SI+Kos+dan+Homestay+Jl.+M.+Sohor+Komp.+Sumatera+Indah+No.+38+Pontianak",
      surveyHours: "Setiap hari, 08.00 – 20.00 WIB",
      instagramUrl: "https://instagram.com/griya.si",
      copyrightText: "© 2026 Griya SI Kost dan Homestay",
    },
  });

  // 5. Seed Fasilitas (Identik Figma)
  const facilityCount = await prisma.facility.count();
  if (facilityCount === 0) {
    await prisma.facility.createMany({
      data: [
        { name: "Kasur", iconKey: "BedDouble", scope: "KAMAR", sortOrder: 1 },
        { name: "Bantal & guling", iconKey: "BedDouble", scope: "KAMAR", sortOrder: 2 },
        { name: "Lemari", iconKey: "Archive", scope: "KAMAR", sortOrder: 3 },
        { name: "AC", iconKey: "Wind", scope: "KAMAR", sortOrder: 4 },
        { name: "Kipas angin", iconKey: "Fan", scope: "KAMAR", sortOrder: 5 },
        { name: "Meja belajar", iconKey: "LampDesk", scope: "KAMAR", sortOrder: 6 },
        { name: "Ventilasi", iconKey: "Wind", scope: "KAMAR", sortOrder: 7 },
        { name: "Cleaning service", iconKey: "Sparkles", scope: "KAMAR", sortOrder: 8 },
        { name: "Kamar mandi dalam", iconKey: "Bath", scope: "KAMAR", sortOrder: 9 },
        { name: "Shower", iconKey: "Droplets", scope: "KAMAR", sortOrder: 10 },
        { name: "Kloset jongkok", iconKey: "Bath", scope: "KAMAR", sortOrder: 11 },
        { name: "Ember mandi", iconKey: "Droplets", scope: "KAMAR", sortOrder: 12 },
        { name: "Ruang tamu", iconKey: "Sofa", scope: "BERSAMA", sortOrder: 1 },
        { name: "Ruang santai", iconKey: "Sofa", scope: "BERSAMA", sortOrder: 2 },
        { name: "Balkon", iconKey: "Sun", scope: "BERSAMA", sortOrder: 3 },
        { name: "Dapur", iconKey: "Utensils", scope: "BERSAMA", sortOrder: 4 },
        { name: "Kulkas bersama", iconKey: "Refrigerator", scope: "BERSAMA", sortOrder: 5 },
        { name: "Dispenser bersama", iconKey: "GlassWater", scope: "BERSAMA", sortOrder: 6 },
        { name: "Laundry", iconKey: "Shirt", scope: "BERSAMA", sortOrder: 7 },
        { name: "Ruang jemur", iconKey: "Sun", scope: "BERSAMA", sortOrder: 8 },
        { name: "Parkir motor", iconKey: "Bike", scope: "BERSAMA", sortOrder: 9 },
        { name: "CCTV 24 jam", iconKey: "ShieldCheck", scope: "BERSAMA", sortOrder: 10 },
        { name: "Akses 24 jam", iconKey: "Clock", scope: "BERSAMA", sortOrder: 11 },
      ],
    });
  }

  // 6. Seed 2 Tipe Kamar Awal beserta Multi-Foto (Identik Figma)
  const roomCount = await prisma.room.count();
  if (roomCount === 0) {
    const allFacilities = await prisma.facility.findMany({ where: { scope: "KAMAR" } });
    const byName = (name: string) => allFacilities.find((f) => f.name === name)?.id;

    await prisma.room.create({
      data: {
        name: "Kamar Non AC",
        slug: "kamar-non-ac",
        roomSize: "3 x 4 m",
        priceMonthly: 700000,
        rentalTerms: "Terima sewa harian (min. 3 hari), bulanan, dan tahunan",
        description:
          "Kamar luas dan nyaman dengan sirkulasi udara baik serta kipas angin, cocok untuk pelajar dan pekerja.",
        sortOrder: 1,
        images: {
          create: [
            { imageUrl: "/images/kamarac.jpeg", altText: "Kamar Non AC", isCover: true, sortOrder: 1 },
            { imageUrl: "/images/toilet.jpeg", altText: "Kamar Mandi", isCover: false, sortOrder: 2 },
          ],
        },
        facilities: {
          create: [
            "Kasur",
            "Bantal & guling",
            "Lemari",
            "Kipas angin",
            "Ventilasi",
            "Cleaning service",
            "Kamar mandi dalam",
            "Shower",
            "Kloset jongkok",
            "Ember mandi",
          ]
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
        roomSize: "3 x 4 m",
        priceMonthly: 1400000,
        rentalTerms: "Terima sewa harian (min. 3 hari), bulanan, dan tahunan",
        description:
          "Kamar luas ber-AC yang sejuk, bersih, dan tenang, dilengkapi perabot lengkap siap huni.",
        sortOrder: 2,
        images: {
          create: [
            { imageUrl: "/images/kamarac.jpeg", altText: "Kamar AC", isCover: true, sortOrder: 1 },
            { imageUrl: "/images/toilet.jpeg", altText: "Kamar Mandi Dalam", isCover: false, sortOrder: 2 },
            { imageUrl: "/images/dapur.jpeg", altText: "Akses Dapur Bersama", isCover: false, sortOrder: 3 },
          ],
        },
        facilities: {
          create: [
            "Kasur",
            "Lemari",
            "AC",
            "Meja belajar",
            "Ventilasi",
            "Cleaning service",
            "Kamar mandi dalam",
            "Shower",
            "Kloset jongkok",
            "Ember mandi",
          ]
            .map((n) => byName(n))
            .filter((id): id is number => Boolean(id))
            .map((facilityId) => ({ facilityId })),
        },
      },
    });
  }

  // 7. Seed 12 Ulasan Dummy Penghuni & Tamu Awal
  const testimonialCount = await prisma.testimonial.count();
  if (testimonialCount === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          authorName: "Rina Kusuma",
          authorRole: "Mahasiswi Untan",
          rating: 5,
          content:
            "Kamarnya luas, bersih, dan pencahayaannya bagus. Lingkungan kompleksnya tenang sekali jadi nyaman untuk belajar maupun istirahat.",
          sortOrder: 1,
        },
        {
          authorName: "Budi Santoso",
          authorRole: "Karyawan Swasta",
          rating: 5,
          content:
            "Lokasi super strategis di tengah kota Pontianak. Dekat tempat makan, GOR, dan rumah sakit. Akses 24 jam sangat memudahkan jadwal kerja.",
          sortOrder: 2,
        },
        {
          authorName: "Dina Maharani",
          authorRole: "Tamu Homestay",
          rating: 5,
          content:
            "Menginap 5 hari bersama keluarga di sini terasa seperti rumah sendiri. Dapur bersama rapi, air lancar, dan ibu kost sangat ramah.",
          sortOrder: 3,
        },
        {
          authorName: "Fajar Pratama",
          authorRole: "Mahasiswa UT",
          rating: 5,
          content:
            "Jalan kaki ke Universitas Terbuka cuma beberapa menit. Harga sudah termasuk listrik jadi tidak perlu pusing biaya tambahan tiap bulan.",
          sortOrder: 4,
        },
        {
          authorName: "Siti Rahmawati",
          authorRole: "Perawat RS Bhayangkara",
          rating: 4,
          content:
            "Dekat banget dengan RS Bhayangkara, pulang shift malam tetap merasa aman karena ada CCTV 24 jam dan lingkungan kompleks tertib.",
          sortOrder: 5,
        },
        {
          authorName: "Hendra Wijaya",
          authorRole: "Pegawai Bank",
          rating: 5,
          content:
            "Kamar AC dingin, kasur empuk, ada meja belajar dan lemari besar. Parkir motor luas dan teduh, sangat direkomendasikan.",
          sortOrder: 6,
        },
        {
          authorName: "Nadia Putri",
          authorRole: "Mahasiswi FKIP",
          rating: 5,
          content:
            "Sudah hampir setahun ngekos di Griya SI dan betah banget. Cleaning service rutin bikin area umum dan koridor selalu bersih.",
          sortOrder: 7,
        },
        {
          authorName: "Arif Hidayat",
          authorRole: "Pekerja Proyek",
          rating: 4,
          content:
            "Sewa bulanan fleksibel dan proses masuknya cepat. Kulkas serta dispenser bersama sangat membantu untuk kebutuhan sehari-hari.",
          sortOrder: 8,
        },
        {
          authorName: "Dewi Lestari",
          authorRole: "Pasutri",
          rating: 5,
          content:
            "Senang sekali ketemu kost bersih yang menerima pasutri dengan aturan jelas dan sopan. Suasana adem, tidak bising, tetangga kamar ramah.",
          sortOrder: 9,
        },
        {
          authorName: "Reza Mahendra",
          authorRole: "Freelancer",
          rating: 5,
          content:
            "Balkon dan ruang santainya enak dipakai kerja sore hari. Dekat Mama Market dan pusat kuliner jadi gampang cari makan.",
          sortOrder: 10,
        },
        {
          authorName: "Yuliana Sari",
          authorRole: "Tamu Homestay",
          rating: 4,
          content:
            "Kamar mandi dalam bersih, shower lancar, dan handuk/perlengkapan rapi. Cocok banget untuk kunjungan dinas singkat di Pontianak.",
          sortOrder: 11,
        },
        {
          authorName: "Taufik Akbar",
          authorRole: "Karyawan BUMN",
          rating: 5,
          content:
            "Pelayanan pengelola responsif dan kekeluargaan. Fasilitas lengkap dengan harga yang sangat bersahabat di area Jl. M. Sohor.",
          sortOrder: 12,
        },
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
