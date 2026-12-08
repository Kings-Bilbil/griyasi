import type { Metadata } from "next";
import { getCachedPublicHomeData, getCachedSiteProfile } from "@/lib/cms-cache";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/utils/format";
import { getSiteUrl, serializeJsonLd } from "@/lib/seo";
import Navbar from "@/components/public/Navbar";
import IntroSplash from "@/components/public/IntroSplash";
import HeroSection from "@/components/public/HeroSection";
import AboutSection, { type HighlightItem } from "@/components/public/AboutSection";
import RoomsSection from "@/components/public/RoomsSection";
import RulesSection from "@/components/public/RulesSection";
import TestimonialsSection from "@/components/public/TestimonialsSection";
import FooterSection from "@/components/public/FooterSection";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const profile = await getCachedSiteProfile();
    if (!profile) return {};

    const cleanTitle = profile.heroTitle.replace(/\n+/g, " ");
    const title = `${profile.brandName} Pontianak | ${cleanTitle}`;
    const description = profile.heroSubtitle.slice(0, 160);

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: "/",
        images: [
          {
            url: profile.heroImageUrl,
            width: 1200,
            height: 630,
            alt: profile.brandName,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [profile.heroImageUrl],
      },
    };
  } catch {
    return {};
  }
}

export default async function HomePage() {
  const [
    profile,
    settings,
    rooms,
    sharedFacilities,
    testimonials,
    ruleCategories,
  ] = await getCachedPublicHomeData();

  if (!profile || !settings) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F6F2E8] px-4 text-center">
        <div className="max-w-md space-y-2">
          <h1 className="text-xl font-bold text-[#1A1A1A]">
            Data Website Belum Tersedia
          </h1>
          <p className="text-sm text-[#555555]">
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

  const siteUrl = getSiteUrl();
  const monthlyPrices = rooms.map((r) => r.priceMonthly);
  const priceRange =
    monthlyPrices.length > 0
      ? `${formatRupiah(Math.min(...monthlyPrices))} - ${formatRupiah(
          Math.max(...monthlyPrices)
        )} / bulan`
      : undefined;

  const parsedGoogleRating = Number(profile.googleRating.replace(",", "."));
  const seoRatingValue = Number.isFinite(parsedGoogleRating)
    ? parsedGoogleRating
    : testimonials.length > 0
    ? Number(
        (
          testimonials.reduce((acc, t) => acc + t.rating, 0) /
          testimonials.length
        ).toFixed(1)
      )
    : undefined;
  const seoReviewCount =
    profile.googleReviewCount > 0
      ? profile.googleReviewCount
      : testimonials.length;
  const hasRules = ruleCategories.length > 0;
  const hasTestimonials = testimonials.length > 0;

  const imageAbsoluteUrl = profile.heroImageUrl.startsWith("https://")
    ? profile.heroImageUrl
    : `${siteUrl}${profile.heroImageUrl}`;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: profile.brandName,
    description: settings.footerDescription,
    url: siteUrl,
    image: imageAbsoluteUrl,
    telephone: `+${settings.whatsappNumber}`,
    priceRange,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.addressText,
      addressLocality: "Pontianak",
      addressRegion: "Kalimantan Barat",
      addressCountry: "ID",
    },
    sameAs: settings.instagramUrl ? [settings.instagramUrl] : undefined,
    amenityFeature: sharedFacilities.map((f) => ({
      "@type": "LocationFeatureSpecification",
      name: f.name,
      value: true,
    })),
    ...(profile.showRating && seoRatingValue && seoReviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: seoRatingValue,
            reviewCount: seoReviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A1A1A]">
      <IntroSplash />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* 1. Header / Navbar */}
      <Navbar
        brandName={profile.brandName}
        hasRules={hasRules}
        hasTestimonials={hasTestimonials}
      />

      <main className="flex-1">
        {/* 2. Beranda (Hero) */}
        <HeroSection
          title={profile.heroTitle}
          subtitle={profile.heroSubtitle}
          imageUrl={profile.heroImageUrl}
          ctaText={profile.heroCtaText}
          showRating={profile.showRating}
          googleRating={profile.googleRating}
          googleReviewCount={profile.googleReviewCount}
        />

        {/* 3. Tentang Kami */}
        <AboutSection
          title={profile.aboutTitle}
          description={profile.aboutDescription}
          highlights={highlights}
        />

        {/* 4. Tipe Kamar & Pop Up Detail */}
        <RoomsSection
          rooms={publicRooms}
          sharedFacilities={sharedFacilities}
          whatsappNumber={settings.whatsappNumber}
          waRoomTemplate={settings.waRoomTemplate}
        />

        {/* 5. Peraturan Kost */}
        <RulesSection categories={ruleCategories} />

        {/* 6. Ulasan Penghuni */}
        <TestimonialsSection
          testimonials={testimonials}
          showRating={profile.showRating}
          googleRating={profile.googleRating}
          googleReviewCount={profile.googleReviewCount}
        />
      </main>

      {/* 7. Footer + Floating WA */}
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
