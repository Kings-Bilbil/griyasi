import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { normalizeAboutGallery } from "@/lib/about-gallery";

export const CMS_TAGS = {
  profile: "cms:profile",
  rooms: "cms:rooms",
  testimonials: "cms:testimonials",
  settings: "cms:settings",
  publicHome: "public:home",
} as const;

export const getCachedSiteProfile = unstable_cache(
  async () => {
    const [profile, galleryRows] = await prisma.$transaction([
      prisma.siteProfile.findUnique({ where: { id: 1 } }),
      prisma.$queryRaw<{ about_gallery: unknown }[]>`
        SELECT about_gallery FROM site_profile WHERE id = 1 LIMIT 1
      `,
    ]);

    return profile
      ? {
          ...profile,
          aboutGallery: normalizeAboutGallery(galleryRows[0]?.about_gallery),
        }
      : null;
  },
  ["cms-site-profile-v4"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.profile],
  }
);

export const getCachedAdminRoomsData = unstable_cache(
  async () => {
    return prisma.$transaction([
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
    ]);
  },
  ["cms-admin-rooms-v4"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.rooms],
  }
);

export const getCachedAdminTestimonials = unstable_cache(
  async () => {
    return prisma.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
    });
  },
  ["cms-admin-testimonials-v5"],
  {
    revalidate: 300,
    tags: [CMS_TAGS.testimonials],
  }
);

export const getCachedSiteSettings = unstable_cache(
  async () => {
    return prisma.siteSettings.findUnique({ where: { id: 1 } });
  },
  ["cms-site-settings-v4"],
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
      galleryRows,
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
      prisma.$queryRaw<{ about_gallery: unknown }[]>`
        SELECT about_gallery FROM site_profile WHERE id = 1 LIMIT 1
      `,
    ]);

    return [
      profile
        ? {
            ...profile,
            aboutGallery: normalizeAboutGallery(galleryRows[0]?.about_gallery),
          }
        : null,
      settings,
      rooms,
      sharedFacilities,
      testimonials,
    ] as const;
  },
  ["public-home-data-v5"],
  {
    revalidate: 300,
    tags: [
      CMS_TAGS.publicHome,
      CMS_TAGS.profile,
      CMS_TAGS.rooms,
      CMS_TAGS.testimonials,
      CMS_TAGS.settings,
    ],
  }
);
