"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { siteSettingsSchema } from "@/lib/validations/cms";
import { sanitizePhoneNumber } from "@/lib/utils/format";

export async function updateSiteSettings(input: unknown) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Data kontak tidak valid." };
  }

  const data = parsed.data;
  await prisma.siteSettings.update({
    where: { id: 1 },
    data: {
      ...data,
      whatsappNumber: sanitizePhoneNumber(data.whatsappNumber),
      instagramUrl: data.instagramUrl || null,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/kontak");
  return { success: true };
}