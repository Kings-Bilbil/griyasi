import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { normalizeAboutGallery } from "@/lib/about-gallery";
import { listRuleCategoriesWithItems } from "@/lib/rules-repo";

export const CMS_TAGS = {
  profile: "cms:profile",
  rooms: "cms:rooms",
  testimonials: "cms:testimonials",
  rules: "cms:rules",
  settings: "cms:settings",
  publicHome: "public:home",
} as const;

interface RawProfileExtras {
  about_gallery: unknown;
  show_rating: number | boolean | null;
  google_rating: string | null;
  google_review_count: number | null;
}

function mergeProfileExtras<T extends Record<string, unknown>>(
  profile: T | null,
  extras?: RawProfileExtras
) {
  if (!profile) return null;
  return {
    ...profile,
    aboutGallery: normalizeAboutGallery(extras?.about_gallery),
    showRating:
      extras?.show_rating === undefined || extras?.show_rating === null
        ? true
        : Boolean(extras.show_rating),
    googleRating: extras?.google_rating?.trim() || "4,6",
    googleReviewCount: Number(extras?.google_review_count ?? 12),
  };
}

export const getCachedSiteProfile = unstable_cache(
  async () => {
    const [profile, extraRows] = await prisma.$transaction([
      prisma.siteProfile.findUnique({ where: { id: 1 } }),
      prisma.$queryRaw<RawProfileExtras[]>`
        SELECT about_gallery, show_rating, google_rating, google_review_count
        FROM site_profile
        WHERE id = 1
        LIMIT 1
      `,
    ]);

    return mergeProfileExtras(profile, extraRows[0]);
  },
  ["cms-site-profile-v6"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.profile],
  }
);

export const getCachedAdminRoomsData = unstable_cache(
  async () => {
    const [rooms, facilities, detailRows] = await prisma.$transaction([
      prisma.room.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          facilities: true,
        },
      }),
      prisma.facility.findMany({
        orderBy: [{ scope: "asc" }, { sortOrder: "asc" }],
      }),
      prisma.$queryRaw<{ id: number; detail_image_url: string | null }[]>`
        SELECT id, detail_image_url FROM room_images
      `,
    ]);

    const detailMap = new Map(
      detailRows.map((r) => [Number(r.id), r.detail_image_url || null])
    );

    const enrichedRooms = rooms.map((room) => ({
      ...room,
      images: room.images.map((img) => ({
        ...img,
        detailImageUrl: detailMap.get(img.id) || null,
      })),
    }));

    return [enrichedRooms, facilities] as const;
  },
  ["cms-admin-rooms-v7"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.rooms],
  }
);

export const getCachedAdminTestimonials = unstable_cache(
  async () => {
    const [rows, sourceRows] = await prisma.$transaction([
      prisma.testimonial.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
      }),
      prisma.$queryRaw<{ id: number; source: string | null }[]>`
        SELECT id, source FROM testimonials
      `,
    ]);
    const sourceMap = new Map(
      sourceRows.map((r) => [Number(r.id), r.source?.trim() || "Ulasan Google"])
    );
    return rows.map((row) => ({
      ...row,
      source: sourceMap.get(row.id) || "Ulasan Google",
    }));
  },
  ["cms-admin-testimonials-v6"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.testimonials],
  }
);

export const getCachedRuleCategories = unstable_cache(
  async () => {
    return listRuleCategoriesWithItems();
  },
  ["cms-rule-categories-v6"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.rules],
  }
);

export const getCachedSiteSettings = unstable_cache(
  async () => {
    return prisma.siteSettings.findUnique({ where: { id: 1 } });
  },
  ["cms-site-settings-v6"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.settings],
  }
);

export const getCachedPublicHomeData = unstable_cache(
  async () => {
    const [
      profile,
      settings,
      rooms,
      sharedFacilities,
      testimonials,
      extraRows,
      sourceRows,
      detailRows,
    ] = await prisma.$transaction([
      prisma.siteProfile.findUnique({ where: { id: 1 } }),
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.room.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          facilities: {
            orderBy: { facility: { sortOrder: "asc" } },
            include: { facility: true },
          },
        },
      }),
      prisma.facility.findMany({
        where: { scope: "BERSAMA" },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.testimonial.findMany({
        where: { isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
      }),
      prisma.$queryRaw<RawProfileExtras[]>`
        SELECT about_gallery, show_rating, google_rating, google_review_count
        FROM site_profile
        WHERE id = 1
        LIMIT 1
      `,
      prisma.$queryRaw<{ id: number; source: string | null }[]>`
        SELECT id, source FROM testimonials
      `,
      prisma.$queryRaw<{ id: number; detail_image_url: string | null }[]>`
        SELECT id, detail_image_url FROM room_images
      `,
    ]);

    const ruleCategories = await listRuleCategoriesWithItems();

    const sourceMap = new Map(
      sourceRows.map((r) => [Number(r.id), r.source?.trim() || "Ulasan Google"])
    );
    const detailMap = new Map(
      detailRows.map((r) => [Number(r.id), r.detail_image_url || null])
    );

    const enrichedTestimonials = testimonials.map((row) => ({
      ...row,
      source: sourceMap.get(row.id) || "Ulasan Google",
    }));

    const enrichedRooms = rooms.map((room) => ({
      ...room,
      images: room.images.map((img) => ({
        ...img,
        detailImageUrl: detailMap.get(img.id) || null,
      })),
    }));

    return [
      mergeProfileExtras(profile, extraRows[0]),
      settings,
      enrichedRooms,
      sharedFacilities,
      enrichedTestimonials,
      ruleCategories,
    ] as const;
  },
  ["public-home-data-v7"],
  {
    revalidate: 300,
    tags: [
      CMS_TAGS.publicHome,
      CMS_TAGS.profile,
      CMS_TAGS.rooms,
      CMS_TAGS.testimonials,
      CMS_TAGS.rules,
      CMS_TAGS.settings,
    ],
  }
);
