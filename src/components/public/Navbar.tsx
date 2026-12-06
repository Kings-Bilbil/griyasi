"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang Kami" },
  { href: "#kamar", label: "Tipe Kamar" },
  { href: "#ulasan", label: "Ulasan" },
  { href: "#peraturan", label: "Peraturan" },
];

export default function Navbar({ brandName }: { brandName: string }) {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#beranda");

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0 && visible[0].target.id) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.05, 0.2, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const shortBrand = brandName.toLowerCase().includes("griya si")
    ? "Griya SI"
    : brandName;

  return (
    <header className="sticky top-0 z-40 bg-[#2F2F2E] border-b border-white/[0.18] h-[76px] md:h-[88px]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-[120px] h-full flex items-center justify-between gap-10">
        {/* Kiri: Brand */}
        <a
          href="#beranda"
          onClick={() => setActiveHref("#beranda")}
          className="font-jakarta font-extrabold text-[26px] md:text-[30px] leading-[1.25] text-white whitespace-nowrap shrink-0"
        >
          {shortBrand}
        </a>

        {/* Kanan: Navigasi Desktop */}
        <nav className="hidden md:flex items-center gap-[28px]">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveHref(link.href)}
                className={`font-afacad text-[18px] leading-[1.25] transition whitespace-nowrap ${
                  isActive
                    ? "font-semibold text-white"
                    : "font-medium text-[#E4E4E2] hover:text-white"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Tombol Hamburger Mobile */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Menu Navigasi"
          className="md:hidden p-2 text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Menu Dropdown Mobile */}
      {open && (
        <nav className="md:hidden bg-[#2F2F2E] border-t border-white/[0.15] px-6 py-4 flex flex-col gap-3 shadow-lg">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveHref(link.href);
                  setOpen(false);
                }}
                className={`py-1.5 font-afacad text-[18px] ${
                  isActive
                    ? "font-semibold text-[#F26A1B]"
                    : "font-medium text-[#E4E4E2]"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
