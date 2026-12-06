import { z } from "zod";

// Validasi URL aman (hanya izinkan path lokal tunggal /... atau https:// valid, tolak //evil.com & javascript:)
const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "URL foto wajib diisi")
  .max(500, "URL foto maksimal 500 karakter")
  .refine((val) => {
    if (val.startsWith("/") && !val.startsWith("//")) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" && parsed.hostname.includes(".");
    } catch {
      return false;
    }
  }, "URL foto hanya boleh path lokal atau HTTPS yang valid");

const safeHttpsUrlSchema = z
  .string()
  .trim()
  .refine((val) => {
    if (val === "") return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" && parsed.hostname.includes(".");
    } catch {
      return false;
    }
  }, "Tautan wajib menggunakan protokol https:// yang valid");

const optionalTariffSchema = z.preprocess(
  (val) => (val === "" || val === undefined || val === 0 || val === "0" ? null : val),
  z.coerce
    .number()
    .int("Tarif harus bilangan bulat")
    .min(10000, "Tarif minimal Rp 10.000")
    .max(1000000000, "Tarif maksimal Rp 1.000.000.000")
    .nullable()
    .optional()
);

// 1. Validasi Login & Ganti Password
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid").max(191),
  password: z.string().min(1, "Password wajib diisi").max(200, "Password terlalu panjang"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi").max(200),
    newPassword: z.string().min(10, "Password baru minimal 10 karakter").max(200),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi").max(200),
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
  aboutGallery: z.array(safeImageUrlSchema).length(3, "Wajib mengisi 3 foto bagian Tentang Kami"),
  highlights: z.array(highlightItemSchema).min(1).max(4),
});

// 3. Validasi Menu CMS 4: Kontak & Footer
export const siteSettingsSchema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{9,20}$/, "Nomor WhatsApp tidak valid")
    .refine((val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 9 && digits.length <= 15;
    }, "Nomor WhatsApp harus terdiri dari 9–15 digit"),
  waGeneralMessage: z.string().trim().min(5).max(500),
  waRoomTemplate: z.string().trim().min(5).max(500),
  footerDescription: z.string().trim().min(5).max(500),
  addressText: z.string().trim().min(5).max(500),
  addressLandmark: z.string().trim().min(3).max(255),
  googleMapsUrl: safeHttpsUrlSchema
    .refine((val) => val.length > 0, "Link Google Maps wajib diisi")
    .refine((val) => val.length <= 500, "Link Google Maps maksimal 500 karakter"),
  surveyHours: z.string().trim().min(3).max(150),
  instagramUrl: safeHttpsUrlSchema
    .refine((val) => val.length <= 255, "Link Instagram maksimal 255 karakter")
    .optional()
    .or(z.literal("")),
  copyrightText: z.string().trim().min(3).max(200),
});

// 4. Validasi Menu CMS 2 & 3: Kamar & Ulasan
export const roomSchema = z.object({
  name: z.string().trim().min(2, "Nama kamar wajib diisi").max(150),
  roomSize: z.string().trim().min(2, "Ukuran kamar wajib diisi. Contoh: 3,5 x 4 m").max(60),
  priceMonthly: z.coerce
    .number()
    .int("Harga bulanan harus bilangan bulat")
    .min(100000, "Harga bulanan minimal Rp 100.000")
    .max(1000000000, "Harga bulanan maksimal Rp 1.000.000.000"),
  priceDaily: optionalTariffSchema,
  priceYearly: optionalTariffSchema,
  rentalTerms: z
    .string()
    .trim()
    .min(3)
    .max(255)
    .optional()
    .default("Terima sewa harian (min. 3 hari), bulanan, dan tahunan"),
  description: z.string().trim().max(2000).optional().default(""),
  isActive: z.boolean().default(true),
  facilityIds: z.array(z.number().int().positive()).max(50),
  images: z
    .array(
      z.object({
        imageUrl: safeImageUrlSchema,
        altText: z.string().trim().max(200).optional().default(""),
        isCover: z.boolean().default(false),
      })
    )
    .min(1, "Minimal 1 foto kamar wajib diunggah")
    .max(20, "Maksimal 20 foto per kamar"),
});

export const testimonialSchema = z.object({
  authorName: z.string().trim().min(2, "Nama penghuni wajib diisi").max(120),
  authorRole: z.string().trim().min(2, "Status penghuni wajib diisi").max(100),
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().trim().max(1000).optional().default(""),
  isPublished: z.boolean().default(true),
});
