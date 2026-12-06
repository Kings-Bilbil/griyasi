interface HeroSectionProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  kitchenImageUrl?: string | null;
  ctaText: string;
  waUrl?: string;
}

function renderTitleWithWavyUnderline(title: string) {
  const lines = title.split("\n");
  let underlinedOnce = false;

  const renderSegment = (text: string, keyPrefix: string) => {
    if (!underlinedOnce && text.includes("Bersih")) {
      underlinedOnce = true;
      const parts = text.split("Bersih");
      return (
        <>
          {parts[0]}
          <span className="relative inline-block">
            Bersih
            <img
              src="/figma/hero-wavy-underline.svg"
              alt=""
              className="absolute left-0 -bottom-1 w-full h-[5px] pointer-events-none select-none"
            />
          </span>
          {parts.slice(1).join("Bersih")}
        </>
      );
    }

    if (!underlinedOnce && !title.includes("Bersih")) {
      const words = text.split(" ");
      if (words.length >= 2) {
        underlinedOnce = true;
        return (
          <>
            {words[0]}{" "}
            <span key={`${keyPrefix}-u`} className="relative inline-block">
              {words[1]}
              <img
                src="/figma/hero-wavy-underline.svg"
                alt=""
                className="absolute left-0 -bottom-1 w-full h-[5px] pointer-events-none select-none"
              />
            </span>{" "}
            {words.slice(2).join(" ")}
          </>
        );
      }
    }

    return text;
  };

  return lines.map((line, idx) => (
    <span key={idx} className="block">
      {renderSegment(line, `l-${idx}`)}
    </span>
  ));
}

export default function HeroSection({
  title,
  subtitle,
  imageUrl,
  kitchenImageUrl,
  ctaText,
}: HeroSectionProps) {
  const mainRoomPhoto = imageUrl || "/figma/hero-room.png";
  const kitchenPhoto = kitchenImageUrl || "/figma/hero-kitchen.png";

  return (
    <section
      id="beranda"
      className="scroll-mt-[76px] md:scroll-mt-[88px] min-h-[calc(100svh-76px)] md:min-h-[calc(100svh-88px)] flex items-center bg-[#2F2F2E] py-10 md:py-[48px] overflow-x-clip"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-[120px]">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,620px)_480px] lg:justify-between items-center gap-12 lg:gap-[80px]">
          {/* Kiri: Hero Copy */}
          <div className="space-y-6">
            <h1 className="font-flux font-extrabold text-[42px] sm:text-[56px] lg:text-[68px] leading-[1.08] lg:leading-[72px] text-white">
              {renderTitleWithWavyUnderline(title)}
            </h1>

            <p className="font-afacad font-normal text-[19px] sm:text-[22px] lg:text-[24px] leading-[1.28] text-[#E4E4E2] max-w-[550px]">
              {subtitle}
            </p>

            <div className="pt-1">
              <a
                href="#kamar"
                className="inline-flex items-center justify-center gap-[18px] bg-[#F26A1B] hover:bg-[#e15e12] text-[#2F2F2E] rounded-[14px] h-[54px] px-6 sm:w-[334px] font-afacad font-semibold text-[18px] sm:text-[20px] leading-[1.25] transition shadow-sm"
              >
                <span>{ctaText}</span>
                <span className="font-medium text-[24px] leading-none" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </div>

          {/* Kanan: Hero Photography */}
          <div className="relative w-full max-w-[480px] h-[420px] sm:h-[552px] mx-auto lg:mx-0">
            {/* Arch Room Photo */}
            <div className="ml-auto w-[84%] sm:w-[400px] h-[380px] sm:h-[500px] rounded-tl-[200px] rounded-tr-[200px] rounded-bl-[24px] rounded-br-[24px] overflow-hidden bg-[#3c3c3a] shadow-xl">
              <img
                src={mainRoomPhoto}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Pill Akses 24 jam */}
            <div className="absolute right-1 sm:right-[8px] top-[28px] sm:top-[46px] bg-[#F26A1B] h-[42px] px-6 rounded-full flex items-center justify-center shadow-md">
              <span className="font-afacad font-semibold text-[16px] sm:text-[18px] leading-[1.25] text-[#2F2F2E] whitespace-nowrap">
                Akses 24 jam
              </span>
            </div>

            {/* Kartu Dapur Bersama */}
            <div className="absolute left-0 bottom-[12px] sm:top-[362px] sm:bottom-auto bg-white rounded-[18px] p-[10px] pb-[12px] w-[162px] sm:w-[180px] shadow-xl">
              <div className="h-[104px] sm:h-[114px] w-full rounded-[11px] overflow-hidden bg-stone-200">
                <img
                  src={kitchenPhoto}
                  alt="Dapur bersama Griya SI"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-afacad font-semibold text-[18px] sm:text-[20px] leading-[1.25] text-[#2F2F2E] mt-2">
                Dapur bersama
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
