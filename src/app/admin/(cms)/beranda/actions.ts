"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CMS_TAGS } from "@/lib/cms-cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { siteProfileSchema } from "@/lib/validations/cms";

export async function updateSiteProfile(input: unknown) {
  const session = await getAdminSession();
  if (!session) {
    return { error: "Sesi habis, silakan login kembali." };
  }

  const parsed = siteProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Data tidak valid." };
  }

  const {
    brandName,
    heroTitle,
    heroSubtitle,
    heroImageUrl,
    heroCtaText,
    showRating,
    googleRating,
    googleReviewCount,
    aboutTitle,
    aboutDescription,
    highlights,
  } = parsed.data;

  const formattedRating = googleRating.replace(".", ",");

  try {
    await prisma.$transaction(async (tx) => {
      await tx.siteProfile.update({
        where: { id: 1 },
        data: {
          brandName,
          heroTitle,
          heroSubtitle,
          heroImageUrl,
          heroCtaText,
          aboutTitle,
          aboutDescription,
          highlights,
        },
      });

      await tx.$executeRaw`
        UPDATE site_profile
        SET show_rating = ${showRating ? 1 : 0},
            google_rating = ${formattedRating},
            google_review_count = ${googleReviewCount},
            updated_at = NOW(3)
        WHERE id = 1
      `;
    });
  } catch (error) {
    console.error("updateSiteProfile error:", error);
    return {
      error: "Gagal menyimpan perubahan ke database. Silakan coba lagi.",
    };
  }

  updateTag(CMS_TAGS.profile);
  updateTag(CMS_TAGS.publicHome);
  revalidatePath("/", "layout");
  revalidatePath("/admin/beranda");

  return { success: true };
}
