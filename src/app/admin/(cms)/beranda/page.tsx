import { getCachedSiteProfile } from "@/lib/cms-cache";
import BerandaForm, { type HighlightItem } from "./BerandaForm";

export default async function AdminBerandaPage() {
  const profile = await getCachedSiteProfile();

  if (!profile) {
    return (
      <p className="font-flux text-[#B42318]">
        Data profil belum di-seed.
      </p>
    );
  }

  const highlights = Array.isArray(profile.highlights)
    ? (profile.highlights as unknown as HighlightItem[])
    : [];

  return (
    <BerandaForm
      initialData={{
        brandName: profile.brandName,
        heroTitle: profile.heroTitle,
        heroSubtitle: profile.heroSubtitle,
        heroImageUrl: profile.heroImageUrl,
        heroCtaText: profile.heroCtaText,
        showRating: profile.showRating,
        googleRating: profile.googleRating,
        googleReviewCount: profile.googleReviewCount,
        aboutTitle: profile.aboutTitle,
        aboutDescription: profile.aboutDescription,
        highlights,
      }}
    />
  );
}
