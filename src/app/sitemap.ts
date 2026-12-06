import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  let lastModified = new Date();

  try {
    const profile = await prisma.siteProfile.findUnique({
      where: { id: 1 },
      select: { updatedAt: true },
    });
    if (profile?.updatedAt) {
      lastModified = profile.updatedAt;
    }
  } catch {
    // Fallback ke tanggal saat ini jika DB tidak tersedia saat build
  }

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
