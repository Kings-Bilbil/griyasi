"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const BASE_NAV_LINKS = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang Kami" },
  { href: "#kamar", label: "Tipe Kamar" },
  { href: "#peraturan", label: "Peraturan" },
  { href: "#ulasan", label: "Ulasan" },
];

export default function Navbar({
  brandName,
  hasRules = true,
  hasTestimonials = true,
}: {
  brandName: string;
  hasRules?: boolean;
  hasTestimonials?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#beranda");

  const headerRef = useRef<HTMLElement>(null);
  const scrollLockRef = useRef(false);
  const unlockTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const navLinks = useMemo(
    () =>
      BASE_NAV_LINKS.filter((item) => {
        if (item.href === "#peraturan" && !hasRules) return false;
        if (item.href === "#ulasan" && !hasTestimonials) return false;
        return true;
      }),
    [hasRules, hasTestimonials]
  );

  const activeIndex = Math.max(
    0,
    navLinks.findIndex((link) => link.href === activeHref)
  );

  const releaseScrollLock = useCallback(() => {
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
    scrollLockRef.current = false;
  }, []);

  const navigateToSection = useCallback(
    (href: string, closeMobile = false) => {
      setActiveHref(href);
      if (closeMobile) setOpen(false);

      releaseScrollLock();
      scrollLockRef.current = true;
      unlockTimerRef.current = window.setTimeout(() => {
        scrollLockRef.current = false;
        unlockTimerRef.current = null;
      }, 1200);

      window.history.replaceState(null, "", href);

      if (href === "#beranda") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const targetEl = document.getElementById(href.slice(1));
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [releaseScrollLock]
  );

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    closeMobile = false
  ) {
    e.preventDefault();
    navigateToSection(href, closeMobile);
  }

  useEffect(() => {
    const computeActiveFromScroll = () => {
      rafRef.current = null;
      if (scrollLockRef.current) return;

      if (window.scrollY < 80) {
        setActiveHref("#beranda");
        return;
      }

      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveHref(navLinks[navLinks.length - 1]?.href || "#beranda");
        return;
      }

      let currentHref = "#beranda";
      for (const link of navLinks) {
        const el = document.getElementById(link.href.slice(1));
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 160) {
          currentHref = link.href;
        }
      }
      setActiveHref(currentHref);
    };

    const handleScroll = () => {
      if (scrollLockRef.current) {
        if (unlockTimerRef.current !== null) {
          window.clearTimeout(unlockTimerRef.current);
        }
        unlockTimerRef.current = window.setTimeout(() => {
          scrollLockRef.current = false;
          unlockTimerRef.current = null;
        }, 180);
        return;
      }

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(computeActiveFromScroll);
      }
    };

    const handleScrollEnd = () => {
      if (scrollLockRef.current) {
        releaseScrollLock();
      }
    };

    const handleManualInterrupt = () => {
      if (scrollLockRef.current) {
        releaseScrollLock();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
      if (
        scrollLockRef.current &&
        (e.key === "ArrowUp" ||
          e.key === "ArrowDown" ||
          e.key === "PageUp" ||
          e.key === "PageDown" ||
          e.key === " " ||
          e.key === "Home" ||
          e.key === "End")
      ) {
        releaseScrollLock();
      }
    };

    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setOpen(false);
      }

      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const anchor = target?.closest('a[href^="#"]') as
        | HTMLAnchorElement
        | null;
      if (!anchor || headerRef.current?.contains(anchor)) return;

      const href = anchor.getAttribute("href");
      if (href && navLinks.some((link) => link.href === href)) {
        e.preventDefault();
        navigateToSection(href, false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("scrollend", handleScrollEnd, { passive: true });
    window.addEventListener("wheel", handleManualInterrupt, { passive: true });
    window.addEventListener("touchstart", handleManualInterrupt, {
      passive: true,
    });
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleDocumentClick);

    rafRef.current = window.requestAnimationFrame(computeActiveFromScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scrollend", handleScrollEnd);
      window.removeEventListener("wheel", handleManualInterrupt);
      window.removeEventListener("touchstart", handleManualInterrupt);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleDocumentClick);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
    };
  }, [navLinks, navigateToSection, releaseScrollLock]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#F2F0EC]"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-[71px] py-2.5 md:py-[12px]">
        {/* Desktop Pill Bar (sesuai Figma WEB) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:block bg-[#F6F2E8] rounded-full p-[6px] max-w-[1298px] mx-auto"
        >
          <div
            style={{
              gridTemplateColumns: `repeat(${navLinks.length}, minmax(0, 1fr))`,
            }}
            className="relative grid items-center"
          >
            <div
              aria-hidden="true"
              style={{
                width: `${100 / navLinks.length}%`,
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              }}
              className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-[#E07A1F] shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform"
            />
            {navLinks.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative z-10 h-[56px] lg:h-[62px] rounded-full font-afacad text-[18px] lg:text-[20px] leading-none flex items-center justify-center transition-colors duration-300 whitespace-nowrap px-4 ${
                    isActive
                      ? "text-white font-semibold"
                      : "text-[#1A1A1A] font-medium hover:text-[#E07A1F]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
        </nav>

        {/* Mobile Bar */}
        <div className="md:hidden flex items-center justify-between h-[52px]">
          <a
            href="#beranda"
            onClick={(e) => handleNavClick(e, "#beranda", true)}
            className="flex items-center shrink-0"
          >
            <img
              src="/figma/logo-griya-si.png"
              alt={brandName}
              className="h-[44px] w-auto object-contain"
            />
          </a>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Tutup Menu Navigasi" : "Buka Menu Navigasi"}
            aria-expanded={open}
            aria-controls="mobile-main-nav"
            className="size-[44px] text-[#1A1A1A] rounded-full bg-[#F6F2E8] hover:bg-[#ebe4d3] flex items-center justify-center transition cursor-pointer"
          >
            <span
              className="relative w-5 h-4 flex flex-col justify-between"
              aria-hidden="true"
            >
              <span
                className={`block h-[2px] w-full rounded-full bg-[#1A1A1A] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                  open ? "translate-y-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[2px] w-full rounded-full bg-[#1A1A1A] transition-opacity duration-200 ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`block h-[2px] w-full rounded-full bg-[#1A1A1A] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center ${
                  open ? "-translate-y-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Menu Dropdown Mobile dengan Transisi Smooth */}
      <div
        id="mobile-main-nav"
        aria-hidden={!open}
        className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Navigasi mobile"
            className="bg-white border-t border-[#F2F0EC] px-5 py-4 flex flex-col gap-2 shadow-lg"
          >
            {navLinks.map((link, idx) => {
              const isActive = activeHref === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  tabIndex={open ? 0 : -1}
                  onClick={(e) => handleNavClick(e, link.href, true)}
                  style={{ transitionDelay: open ? `${idx * 35}ms` : "0ms" }}
                  className={`min-h-[44px] px-4 py-2.5 rounded-full font-afacad text-[18px] flex items-center transition-[opacity,transform,background-color,color] duration-300 ease-out ${
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-2 opacity-0"
                  } ${
                    isActive
                      ? "bg-[#E07A1F] text-white font-semibold"
                      : "bg-[#F6F2E8]/60 text-[#1A1A1A] font-medium hover:bg-[#F6F2E8]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
