"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CMS_TAGS } from "@/lib/cms-cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { siteProfileSchema } from "@/lib/validations/cms";

export async function updateSiteProfile(input: unknown) {
  // 1. Pastikan hanya admin yang sudah login yang bisa mengubah data
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sesi habis, silakan login kembali." };
  }

  // 2. Validasi payload dengan skema Zod
  const parsed = siteProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Data tidak valid." };
  }

  // 3. Simpan ke MySQL
  const { aboutGallery, aboutImageUrl, ...profileFields } = parsed.data;
  try {
    await prisma.siteProfile.update({
      where: { id: 1 },
      data: {
        ...profileFields,
        aboutImageUrl: aboutImageUrl || null,
      },
    });
    await prisma.$executeRaw`
      UPDATE site_profile
      SET about_gallery = CAST(${JSON.stringify(aboutGallery)} AS JSON),
          updated_at = NOW(3)
      WHERE id = 1
    `;
  } catch (error) {
    console.error("updateSiteProfile error:", error);
    return {
      error: "Gagal menyimpan perubahan ke database. Silakan coba lagi.",
    };
  }

  // 4. Segarkan cache halaman publik & halaman admin
  updateTag(CMS_TAGS.profile);
  updateTag(CMS_TAGS.publicHome);
  revalidatePath("/", "layout");
  revalidatePath("/admin/beranda");

  return { success: true };
}