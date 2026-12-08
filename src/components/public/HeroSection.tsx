import ScrollReveal from "./ScrollReveal";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText: string;
  showRating?: boolean;
  googleRating?: string;
  googleReviewCount?: number;
}

function renderTitleHighlightLastWord(title: string) {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return <span className="text-[#1A1A1A]">{title}</span>;
  }
  const leading = words.slice(0, -1).join(" ");
  const lastWord = words[words.length - 1];

  return (
    <>
      <span className="text-[#1A1A1A]">{leading} </span>
      <span className="text-[#E07A1F]">{lastWord}</span>
    </>
  );
}

export default function HeroSection({
  title,
  subtitle,
  imageUrl,
  ctaText,
  showRating = true,
  googleRating = "4,6",
  googleReviewCount = 12,
}: HeroSectionProps) {
  const mainPhoto = imageUrl || "/figma/hero-room.png";
  const cleanUrl = mainPhoto.split("?")[0].toLowerCase();
  const isTransparentFriendly = cleanUrl.endsWith(".png") || cleanUrl.endsWith(".webp");

  return (
    <section
      id="beranda"
      className="scroll-mt-[84px] md:scroll-mt-[96px] bg-white pt-4 pb-12 md:pt-6 md:pb-16 overflow-x-clip"
    >
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-[60px]">
        {/* Baris Atas: Badge Halo! (kiri) & Rating Google (kanan) */}
        <ScrollReveal waitForIntro delay={0} direction="down" duration={560}>
          <div className="flex items-start justify-between gap-4 min-h-[76px]">
            <div className="pt-2">
              <img
                src="/figma/hero-halo-badge.png"
                alt="Halo!"
                className="h-[52px] sm:h-[64px] w-auto object-contain select-none"
              />
            </div>

            {showRating && (
              <div className="text-right shrink-0 space-y-1">
                <div
                  className="flex items-center justify-end gap-0.5 text-[#E07A1F] text-[20px] sm:text-[26px] leading-none"
                  aria-label="Rating 5 bintang"
                >
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                  <span>★</span>
                </div>
                <p className="font-afacad font-bold text-[34px] sm:text-[46px] leading-[1.05] text-[#1A1A1A]">
                  {googleRating}
                </p>
                <p className="font-flux text-[14px] sm:text-[18px] leading-snug text-[#555555]">
                  dari {googleReviewCount} Ulasan Google
                </p>
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Konten Utama Hero 2 Kolom */}
        <div className="mt-4 lg:mt-2 grid grid-cols-1 lg:grid-cols-[minmax(0,520px)_1fr] items-center gap-8 lg:gap-10">
          {/* Kiri: Judul, Tagline, & Tombol Pill Oranye */}
          <div className="text-center flex flex-col items-center space-y-4 sm:space-y-6">
            <ScrollReveal waitForIntro delay={90} duration={620}>
              <h1 className="font-afacad font-bold text-[44px] sm:text-[62px] xl:text-[78px] leading-[1.06] tracking-[-0.02em]">
                {renderTitleHighlightLastWord(title)}
              </h1>
            </ScrollReveal>

            <ScrollReveal waitForIntro delay={170} duration={620}>
              <p className="font-afacad font-normal text-[20px] sm:text-[26px] xl:text-[28px] leading-[1.3] text-[#3A3A3A] max-w-[440px]">
                {subtitle}
              </p>
            </ScrollReveal>

            <ScrollReveal waitForIntro delay={240} duration={620}>
              <div className="pt-4 sm:pt-6">
                <a
                  href="#kamar"
                  className="inline-flex items-center justify-center gap-3 bg-[#E07A1F] hover:bg-[#cf6d17] text-[#1A1A1A] rounded-full h-[58px] sm:h-[68px] px-7 sm:px-9 font-afacad font-semibold text-[18px] sm:text-[21px] leading-none transition shadow-sm"
                >
                  <span>{ctaText}</span>
                  <span
                    className="font-medium text-[24px] leading-none"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </a>
              </div>
            </ScrollReveal>
          </div>

          {/* Kanan: Foto Utama Bangunan Kost */}
          <ScrollReveal
            waitForIntro
            delay={160}
            direction="scale"
            duration={700}
            className="w-full max-w-[900px] mx-auto"
          >
            <div className="w-full aspect-[19/12] flex items-center justify-center overflow-hidden rounded-[24px]">
              <img
                src={mainPhoto}
                alt={title}
                fetchPriority="high"
                className={`w-full h-full ${
                  isTransparentFriendly
                    ? "object-contain"
                    : "object-cover rounded-[24px]"
                }`}
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
