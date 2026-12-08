"use client";

import { useEffect, useRef, useState } from "react";
import ScrollReveal from "./ScrollReveal";

export interface HighlightItem {
  icon: string;
  title: string;
  description: string;
}

const CARD_THEMES = [
  {
    bg: "bg-[#E07A1F]",
    text: "text-[#1A1A1A]",
    desktopPlace: "lg:left-0 lg:top-0",
    desktopRotate: "lg:rotate-6",
    tabletTilt: "-rotate-1 hover:rotate-0",
    fallbackIllustration: "/figma/about-shield.png",
  },
  {
    bg: "bg-[#A3B18A]",
    text: "text-[#1A1A1A]",
    desktopPlace: "lg:left-[240px] lg:top-[12px]",
    desktopRotate: "lg:-rotate-3",
    tabletTilt: "rotate-1 hover:rotate-0",
    fallbackIllustration: "/figma/about-sparkles.png",
  },
  {
    bg: "bg-[#D7C3A1]",
    text: "text-[#1A1A1A]",
    desktopPlace: "lg:left-[480px] lg:top-0",
    desktopRotate: "lg:rotate-3",
    tabletTilt: "rotate-1 hover:rotate-0",
    fallbackIllustration: "/figma/about-calendar.png",
  },
  {
    bg: "bg-[#A84F2A]",
    text: "text-[#1A1A1A]",
    desktopPlace: "lg:left-[720px] lg:top-[12px]",
    desktopRotate: "lg:-rotate-5",
    tabletTilt: "-rotate-1 hover:rotate-0",
    fallbackIllustration: "/figma/about-location.png",
  },
];

const ICON_TO_ILLUSTRATION: Record<string, string> = {
  ShieldCheck: "/figma/about-shield.png",
  Sparkles: "/figma/about-sparkles.png",
  CalendarClock: "/figma/about-calendar.png",
  MapPin: "/figma/about-location.png",
  Clock: "/figma/about-shield.png",
  Zap: "/figma/about-sparkles.png",
  Users: "/figma/about-calendar.png",
  Home: "/figma/about-location.png",
};

function renderAboutTitle(title: string) {
  const words = title.trim().split(/\s+/).filter(Boolean);
  const kostIndex = words.findIndex((w) => w.toLowerCase() === "kost");
  const highlightIndex = kostIndex !== -1 ? kostIndex : words.length - 1;

  if (words.length <= 1) {
    return <span className="text-[#1A1A1A]">{title}</span>;
  }

  return words.map((word, idx) => (
    <span key={idx}>
      {idx > 0 ? " " : ""}
      <span
        className={
          idx === highlightIndex ? "text-[#E07A1F]" : "text-[#1A1A1A]"
        }
      >
        {word}
      </span>
    </span>
  ));
}

export default function AboutSection({
  title,
  description,
  highlights,
}: {
  title: string;
  description: string;
  highlights: HighlightItem[];
}) {
  const displayHighlights = highlights.slice(0, 4);
  const carouselRef = useRef<HTMLDivElement>(null);
  const isClickScrollingRef = useRef(false);
  const clickScrollTimerRef = useRef<number | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    return () => {
      if (clickScrollTimerRef.current !== null) {
        window.clearTimeout(clickScrollTimerRef.current);
      }
    };
  }, []);

  function handleMobileScroll() {
    if (isClickScrollingRef.current) return;
    const container = carouselRef.current;
    if (!container) return;
    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    const cards = Array.from(container.children) as HTMLElement[];
    let closestIndex = 0;
    let minDistance = Infinity;
    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(containerCenter - cardCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = idx;
      }
    });
    if (closestIndex !== activeSlide) {
      setActiveSlide(closestIndex);
    }
  }

  function scrollToSlide(index: number) {
    const container = carouselRef.current;
    const targetCard = container?.children[index] as HTMLElement | undefined;
    if (!container || !targetCard) return;
    isClickScrollingRef.current = true;
    if (clickScrollTimerRef.current !== null) {
      window.clearTimeout(clickScrollTimerRef.current);
    }
    clickScrollTimerRef.current = window.setTimeout(() => {
      isClickScrollingRef.current = false;
      clickScrollTimerRef.current = null;
    }, 650);
    const left =
      targetCard.offsetLeft -
      (container.clientWidth - targetCard.offsetWidth) / 2;
    container.scrollTo({ left, behavior: "smooth" });
    setActiveSlide(index);
  }

  return (
    <section
      id="tentang"
      className="scroll-mt-[84px] md:scroll-mt-[96px] bg-white py-14 md:py-[64px] overflow-x-clip"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-[120px]">
        {/* Header Rata Tengah */}
        <ScrollReveal>
          <div className="max-w-[780px] mx-auto text-center space-y-3">
            <h2 className="font-afacad font-bold text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.1] tracking-[-0.02em]">
              {renderAboutTitle(title)}
            </h2>
            <p className="font-afacad font-normal text-[18px] sm:text-[22px] leading-[1.4] text-[#555555] whitespace-pre-line">
              {description}
            </p>
          </div>
        </ScrollReveal>

        {/* Mobile (< md): Interactive Swipeable Fanned Card Deck */}
        {displayHighlights.length > 0 && (
          <div className="md:hidden mt-8">
            <div className="-mx-6">
              <div
                ref={carouselRef}
                onScroll={handleMobileScroll}
                className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-[9vw] py-4"
              >
                {displayHighlights.map((item, idx) => {
                  const theme = CARD_THEMES[idx % CARD_THEMES.length];
                  const illustrationSrc =
                    ICON_TO_ILLUSTRATION[item.icon] ||
                    theme.fallbackIllustration;
                  const isActive = idx === activeSlide;
                  const tiltClass = isActive
                    ? "rotate-0 scale-100 shadow-[0_14px_28px_rgba(26,26,26,0.14)] opacity-100"
                    : idx < activeSlide
                    ? "-rotate-2 scale-[0.94] opacity-85"
                    : "rotate-2 scale-[0.94] opacity-85";

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => scrollToSlide(idx)}
                      aria-label={`Keunggulan ${idx + 1}: ${item.title}`}
                      className={`w-[82vw] max-w-[300px] h-[300px] shrink-0 snap-center rounded-[26px] p-6 text-left flex flex-col justify-between transition-all duration-300 ease-out cursor-pointer ${theme.bg} ${theme.text} ${tiltClass}`}
                    >
                      <div className="flex-1 flex items-center justify-center pt-2">
                        <img
                          src={illustrationSrc}
                          alt=""
                          className="w-[104px] h-[104px] object-contain drop-shadow-sm select-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-afacad font-bold text-[24px] leading-[1.2]">
                          {item.title}
                        </h3>
                        <p className="font-afacad font-normal text-[16px] leading-[1.35]">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dot Pagination (target sentuh 44x44px) + Petunjuk Geser */}
            <div className="mt-1 flex flex-col items-center gap-1">
              <div
                className="flex items-center justify-center"
                role="tablist"
                aria-label="Navigasi kartu keunggulan"
              >
                {displayHighlights.map((item, idx) => {
                  const active = idx === activeSlide;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Lihat kartu ${item.title}`}
                      onClick={() => scrollToSlide(idx)}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className={`h-2 rounded-full transition-all duration-300 ${
                          active
                            ? "w-7 bg-[#E07A1F]"
                            : "w-2 bg-[#D6D6D0] hover:bg-[#B8B8B0]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="font-flux text-[13px] text-[#6B6A66]">
                Geser untuk melihat keunggulan ({activeSlide + 1}/
                {displayHighlights.length})
              </p>
            </div>
          </div>
        )}

        {/* Tablet (md to < lg): Grid 2x2 Seimbang */}
        <div className="hidden md:grid lg:hidden mt-10 grid-cols-2 gap-6 max-w-[680px] mx-auto">
          {displayHighlights.map((item, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const illustrationSrc =
              ICON_TO_ILLUSTRATION[item.icon] || theme.fallbackIllustration;

            return (
              <ScrollReveal key={idx} delay={idx * 90}>
                <div
                  className={`h-[340px] rounded-[28px] p-[28px] flex flex-col justify-between transition-all duration-300 cursor-default shadow-sm hover:shadow-[0_12px_20px_rgba(0,0,0,0.16)] ${theme.bg} ${theme.text} ${theme.tabletTilt}`}
                >
                  <div className="flex-1 flex items-center justify-center pt-4">
                    <img
                      src={illustrationSrc}
                      alt=""
                      className="w-[112px] h-[112px] object-contain drop-shadow-sm select-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-afacad font-bold text-[25px] leading-[1.2]">
                      {item.title}
                    </h3>
                    <p className="font-afacad font-normal text-[16px] leading-[1.35]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Desktop (lg+): 4 Fanned InfoCards (Identik Figma) */}
        <div className="hidden lg:block mt-[64px] max-w-[1000px] mx-auto h-[424px] relative">
          {displayHighlights.map((item, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const illustrationSrc =
              ICON_TO_ILLUSTRATION[item.icon] || theme.fallbackIllustration;

            return (
              <ScrollReveal
                key={idx}
                delay={idx * 90}
                className={`absolute w-[280px] hover:z-30 ${theme.desktopPlace}`}
              >
                <div
                  className={`h-[380px] rounded-[28px] p-[28px] flex flex-col justify-between transition-all duration-300 cursor-default ${theme.bg} ${theme.text} ${theme.desktopRotate} hover:rotate-0 hover:-translate-y-4 hover:shadow-[0_12px_20px_rgba(0,0,0,0.18)]`}
                >
                  <div className="flex-1 flex items-center justify-center pt-4">
                    <img
                      src={illustrationSrc}
                      alt=""
                      className="w-[116px] h-[116px] object-contain drop-shadow-sm select-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-afacad font-bold text-[25px] leading-[1.2]">
                      {item.title}
                    </h3>
                    <p className="font-afacad font-normal text-[16px] leading-[1.35]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
