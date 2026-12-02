import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/utils/format";
import Navbar from "@/components/public/Navbar";
import HeroSection from "@/components/public/HeroSection";
import AboutSection, { type HighlightItem } from "@/components/public/AboutSection";
import RoomsSection from "@/components/public/RoomsSection";
import TestimonialsSection from "@/components/public/TestimonialsSection";
import FooterSection from "@/components/public/FooterSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, settings, rooms, sharedFacilities, testimonials] =
    await prisma.$transaction([
      prisma.siteProfile.findUnique({ where: { id: 1 } }),
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.room.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          facilities: {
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
    ]);

  if (!profile || !settings) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FDF6EC] px-4 text-center">
        <div className="max-w-md space-y-2">
          <h1 className="text-xl font-bold text-[#22302B]">
            Data Website Belum Tersedia
          </h1>
          <p className="text-sm text-stone-600">
            Jalankan perintah seed database terlebih dahulu untuk mengisi konten awal Griya SI.
          </p>
        </div>
      </main>
    );
  }

  const generalWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.waGeneralMessage
  );

  const highlights = Array.isArray(profile.highlights)
    ? (profile.highlights as unknown as HighlightItem[])
    : [];

  const publicRooms = rooms.map((room) => ({
    id: room.id,
    name: room.name,
    roomSize: room.roomSize,
    priceMonthly: room.priceMonthly,
    priceDaily: room.priceDaily,
    priceYearly: room.priceYearly,
    rentalTerms: room.rentalTerms,
    description: room.description,
    images: room.images,
    facilities: room.facilities.map((rf) => rf.facility),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#22302B]">
      {/* 1. Header / Navbar */}
      <Navbar brandName={profile.brandName} waUrl={generalWaUrl} />

      <main className="flex-1">
        {/* 2. Beranda (Hero) */}
        <HeroSection
          title={profile.heroTitle}
          subtitle={profile.heroSubtitle}
          imageUrl={profile.heroImageUrl}
          ctaText={profile.heroCtaText}
          waUrl={generalWaUrl}
        />

        {/* 3. Tentang Kami */}
        <AboutSection
          title={profile.aboutTitle}
          description={profile.aboutDescription}
          imageUrl={profile.aboutImageUrl}
          highlights={highlights}
        />

        {/* 4. Tipe Kamar, Harga & Fasilitas */}
        <RoomsSection
          rooms={publicRooms}
          sharedFacilities={sharedFacilities}
          whatsappNumber={settings.whatsappNumber}
          waRoomTemplate={settings.waRoomTemplate}
        />

        {/* 5. Ulasan Penghuni */}
        <TestimonialsSection testimonials={testimonials} />
      </main>

      {/* 6. Footer */}
      <FooterSection
        brandName={profile.brandName}
        footerDescription={settings.footerDescription}
        addressText={settings.addressText}
        addressLandmark={settings.addressLandmark}
        googleMapsUrl={settings.googleMapsUrl}
        whatsappNumber={settings.whatsappNumber}
        waUrl={generalWaUrl}
        surveyHours={settings.surveyHours}
        instagramUrl={settings.instagramUrl}
        copyrightText={settings.copyrightText}
      />
    </div>
  );
}
