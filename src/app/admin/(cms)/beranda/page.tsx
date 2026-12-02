import { prisma } from "@/lib/prisma";
import BerandaForm, { type HighlightItem } from "./BerandaForm";

export default async function AdminBerandaPage() {
  const profile = await prisma.siteProfile.findUnique({ where: { id: 1 } });

  if (!profile) {
    return <p className="text-red-600">Data profil belum di-seed.</p>;
  }

  const highlights = Array.isArray(profile.highlights)
    ? (profile.highlights as unknown as HighlightItem[])
    : [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#22302B]">
        Beranda & Tentang Kami
      </h1>
      <p className="text-sm text-stone-500 mt-1 mb-6">
        Atur foto utama, teks sambutan, profil kost, dan poin keunggulan.
      </p>

      <BerandaForm
        initialData={{
          brandName: profile.brandName,
          heroTitle: profile.heroTitle,
          heroSubtitle: profile.heroSubtitle,
          heroImageUrl: profile.heroImageUrl,
          heroCtaText: profile.heroCtaText,
          aboutTitle: profile.aboutTitle,
          aboutDescription: profile.aboutDescription,
          aboutImageUrl: profile.aboutImageUrl || "",
          highlights,
        }}
      />
    </div>
  );
}