"use client";

import { useState } from "react";
import { Menu, X, MessageCircle } from "lucide-react";

const NAV_LINKS = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang Kami" },
  { href: "#kamar", label: "Tipe Kamar" },
  { href: "#ulasan", label: "Ulasan" },
];

export default function Navbar({
  brandName,
  waUrl,
}: {
  brandName: string;
  waUrl: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Kiri: Logo & Nama Kost */}
        <a href="#beranda" className="flex items-center gap-2.5">
          <img
            src="/images/logo.jpeg"
            alt={brandName}
            className="w-9 h-9 rounded-full object-cover border border-stone-200"
          />
          <span className="font-bold text-[#22302B] text-base sm:text-lg">
            {brandName}
          </span>
        </a>

        {/* Tengah: Link Navigasi Desktop */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-stone-600 hover:text-[#5E7A5D] transition"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Kanan: CTA WhatsApp & Tombol Menu Mobile */}
        <div className="flex items-center gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#5E7A5D] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#4c654b] transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Menu Navigasi"
            className="md:hidden p-2 text-stone-700"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu Dropdown Mobile */}
      {open && (
        <nav className="md:hidden bg-white border-t border-stone-200 px-4 py-3 flex flex-col gap-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-2 text-sm font-medium text-stone-700 hover:text-[#5E7A5D]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}