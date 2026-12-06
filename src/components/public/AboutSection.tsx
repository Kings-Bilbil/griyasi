export interface HighlightItem {
  icon: string;
  title: string;
  description: string;
}

const CARD_THEMES = [
  {
    bg: "bg-[#E07A1F]",
    text: "text-[#1A1A1A]",
    border: "border-[#1A1A1A]",
    desktopPos: "lg:left-0 lg:top-0 lg:rotate-6",
    iconSrc: "/figma/feature-icon-1.svg",
  },
  {
    bg: "bg-[#A3B18A]",
    text: "text-[#1A1A1A]",
    border: "border-[#1A1A1A]",
    desktopPos: "lg:left-[240px] lg:top-[12px] lg:-rotate-3",
    iconSrc: "/figma/feature-icon-2.svg",
  },
  {
    bg: "bg-[#D7C3A1]",
    text: "text-[#1A1A1A]",
    border: "border-[#1A1A1A]",
    desktopPos: "lg:left-[480px] lg:top-0 lg:rotate-3",
    iconSrc: "/figma/feature-icon-3.svg",
  },
  {
    bg: "bg-[#435F3A]",
    text: "text-white",
    border: "border-white",
    desktopPos: "lg:left-[720px] lg:top-[12px] lg:-rotate-5",
    iconSrc: "/figma/feature-icon-4.svg",
  },
];

const FACILITY_PHOTOS = [
  { src: "/figma/tentang-kamar.png", alt: "Suasana kamar nyaman Griya SI" },
  { src: "/figma/tentang-km.png", alt: "Kamar mandi bersih Griya SI" },
  { src: "/figma/tentang-dapur.png", alt: "Dapur bersama Griya SI" },
];

export default function AboutSection({
  title,
  description,
  galleryImages,
  highlights,
}: {
  title: string;
  description: string;
  imageUrl?: string | null;
  galleryImages?: string[];
  highlights: HighlightItem[];
}) {
  const displayHighlights = highlights.slice(0, 4);
  const photos = FACILITY_PHOTOS.map((photo, idx) => ({
    src: galleryImages?.[idx] || photo.src,
    alt: photo.alt,
  }));

  return (
    <section
      id="tentang"
      className="scroll-mt-[76px] md:scroll-mt-[88px] min-h-[calc(100svh-76px)] md:min-h-[calc(100svh-88px)] flex flex-col justify-center bg-[#F6F2E8] relative"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-[120px] pt-12 md:pt-[52px] pb-12 md:pb-[56px]">
        {/* Header 2 Kolom */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <h2 className="font-flux font-extrabold text-[40px] sm:text-[52px] lg:text-[64px] leading-[1.12] text-[#1A1A1A] max-w-[640px]">
            {title}
          </h2>
          <p className="font-afacad font-normal text-[18px] md:text-[20px] leading-[26px] text-[#555555] max-w-[420px] whitespace-pre-line">
            {description}
          </p>
        </div>

        {/* 4 Fanned InfoCards (Desktop Fanned Stack / Mobile Grid) */}
        <div className="mt-10 md:mt-[76px] grid grid-cols-1 sm:grid-cols-2 lg:block gap-5 max-w-[680px] lg:max-w-[1000px] mx-auto lg:h-[424px] lg:relative">
          {displayHighlights.map((item, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            return (
              <div
                key={idx}
                className={`lg:absolute lg:w-[280px] h-[340px] sm:h-[380px] rounded-[28px] p-[28px] flex flex-col justify-between transition-all duration-300 cursor-default ${theme.bg} ${theme.text} ${theme.desktopPos} lg:hover:rotate-0 lg:hover:-translate-y-4 lg:hover:z-30 hover:shadow-[0_12px_20px_rgba(0,0,0,0.18)]`}
              >
                <p className="font-afacad font-medium text-[15px] leading-[20px]">
                  Poin #{idx + 1}
                </p>

                <div
                  className={`mx-auto size-[72px] rounded-full border-[1.5px] ${theme.border} flex items-center justify-center`}
                >
                  <img
                    src={theme.iconSrc}
                    alt=""
                    className="size-[32px] object-contain"
                  />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-afacad font-bold text-[26px] leading-[32px]">
                    {item.title}
                  </h3>
                  <p className="font-afacad font-normal text-[15px] leading-[20px]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3 Foto Fasilitas */}
        <div className="mt-10 md:mt-[12px] grid grid-cols-1 sm:grid-cols-3 gap-6">
          {photos.map((photo, idx) => (
            <div
              key={idx}
              className="h-[160px] rounded-[24px] overflow-hidden bg-stone-200"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Lengkungan Pemisah Bawah (Curved Hero Edge) */}
      <div className="w-full h-[28px] sm:h-[40px] md:h-[48px] bg-[#EDEDEB] overflow-hidden">
        <img
          src="/figma/curved-hero-edge.svg"
          alt=""
          className="w-full h-full object-fill block"
        />
      </div>
    </section>
  );
}
