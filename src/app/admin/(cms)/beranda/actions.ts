"use server";

import { revalidatePath } from "next/cache";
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
  const data = parsed.data;
  await prisma.siteProfile.update({
    where: { id: 1 },
    data: {
      ...data,
      aboutImageUrl: data.aboutImageUrl || null,
    },
  });

  // 4. Segarkan cache halaman publik & halaman admin
  revalidatePath("/");
  revalidatePath("/admin/beranda");

  return { success: true };
}