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
      key={String(profile.updatedAt)}
      initialData={{
        brandName: profile.brandName,
        heroTitle: profile.heroTitle,
        heroSubtitle: profile.heroSubtitle,
        heroImageUrl: profile.heroImageUrl,
        heroCtaText: profile.heroCtaText,
        aboutTitle: profile.aboutTitle,
        aboutDescription: profile.aboutDescription,
        aboutImageUrl: profile.aboutImageUrl || "",
        aboutGallery: profile.aboutGallery,
        highlights,
      }}
    />
  );
}
