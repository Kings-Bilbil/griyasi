import { z } from "zod";

// Validasi URL aman (hanya izinkan path lokal tunggal /... atau https://, tolak //evil.com)
const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "URL foto wajib diisi")
  .refine(
    (val) =>
      (val.startsWith("/") && !val.startsWith("//")) ||
      val.startsWith("https://"),
    "URL foto hanya boleh path lokal atau HTTPS"
  );

const safeHttpsUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || val.startsWith("https://"),
    "Tautan wajib menggunakan protokol https://"
  );

// 1. Validasi Login & Ganti Password
export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
    newPassword: z.string().min(10, "Password baru minimal 10 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirmPassword"],
  });

// 2. Validasi Menu CMS 1: Beranda & Tentang Kami
export const highlightItemSchema = z.object({
  icon: z.string().trim().min(1).max(40),
  title: z.string().trim().min(2, "Judul keunggulan minimal 2 karakter").max(80),
  description: z.string().trim().min(4, "Deskripsi minimal 4 karakter").max(200),
});

export const siteProfileSchema = z.object({
  brandName: z.string().trim().min(2).max(120),
  heroTitle: z.string().trim().min(5).max(200),
  heroSubtitle: z.string().trim().min(10).max(1000),
  heroImageUrl: safeImageUrlSchema,
  heroCtaText: z.string().trim().min(2).max(80),
  aboutTitle: z.string().trim().min(5).max(200),
  aboutDescription: z.string().trim().min(10).max(2000),
  aboutImageUrl: safeImageUrlSchema.optional().or(z.literal("")),
  highlights: z.array(highlightItemSchema).min(1).max(4),
});

// 3. Validasi Menu CMS 4: Kontak & Footer
export const siteSettingsSchema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{9,20}$/, "Nomor WhatsApp tidak valid"),
  waGeneralMessage: z.string().trim().min(5).max(500),
  waRoomTemplate: z.string().trim().min(5).max(500),
  footerDescription: z.string().trim().min(5).max(500),
  addressText: z.string().trim().min(5).max(500),
  addressLandmark: z.string().trim().min(3).max(255),
  googleMapsUrl: safeHttpsUrlSchema.refine(
    (val) => val.length > 0,
    "Link Google Maps wajib diisi"
  ),
  surveyHours: z.string().trim().min(3).max(150),
  instagramUrl: safeHttpsUrlSchema.optional().or(z.literal("")),
  copyrightText: z.string().trim().min(3).max(200),
});

// 4. Validasi Menu CMS 2 & 3: Kamar & Ulasan
export const roomSchema = z.object({
  name: z.string().trim().min(2, "Nama kamar wajib diisi").max(150),
  roomSize: z.string().trim().min(2, "Ukuran kamar wajib diisi").max(60),
  priceMonthly: z.coerce.number().int().min(100000, "Harga bulanan minimal Rp 100.000"),
  priceDaily: z.coerce.number().int().min(0).optional().nullable(),
  priceYearly: z.coerce.number().int().min(0).optional().nullable(),
  rentalTerms: z.string().trim().min(3).max(255),
  description: z.string().trim().min(10).max(2000),
  isActive: z.boolean().default(true),
  facilityIds: z.array(z.number().int().positive()),
  images: z
    .array(
      z.object({
        imageUrl: safeImageUrlSchema,
        altText: z.string().trim().max(200).optional().default(""),
        isCover: z.boolean().default(false),
      })
    )
    .min(1, "Minimal 1 foto kamar wajib diunggah"),
});

export const testimonialSchema = z.object({
  authorName: z.string().trim().min(2, "Nama penghuni wajib diisi").max(120),
  authorRole: z.string().trim().min(2, "Status penghuni wajib diisi").max(100),
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().trim().min(10, "Komentar minimal 10 karakter").max(1000),
  isPublished: z.boolean().default(true),
});