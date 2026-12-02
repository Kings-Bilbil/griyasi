"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  BedDouble,
  MessageSquareQuote,
  Phone,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

const MENU_ITEMS = [
  { href: "/admin/beranda", label: "Beranda & Tentang Kami", icon: Home },
  { href: "/admin/kamar", label: "Tipe Kamar & Fasilitas", icon: BedDouble },
  { href: "/admin/ulasan", label: "Kelola Ulasan", icon: MessageSquareQuote },
  { href: "/admin/kontak", label: "Kontak & Footer", icon: Phone },
];

export default function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [openMobile, setOpenMobile] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col md:flex-row">
      {/* Header Mobile */}
      <header className="md:hidden flex items-center justify-between bg-[#22302B] text-white px-4 py-3">
        <span className="font-bold">CMS Griya SI</span>
        <button
          type="button"
          onClick={() => setOpenMobile(!openMobile)}
          aria-label="Toggle Menu"
        >
          {openMobile ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar 5 Menu Utama */}
      <aside
        className={`${
          openMobile ? "block" : "hidden"
        } md:flex md:w-64 md:flex-col bg-[#22302B] text-stone-100 p-4 justify-between shrink-0`}
      >
        <div>
          <div className="hidden md:block px-2 py-3 mb-4 border-b border-white/10">
            <h2 className="text-lg font-bold text-white">CMS Griya SI</h2>
            <p className="text-xs text-stone-300 mt-0.5">Halo, {adminName}</p>
          </div>

          <nav className="space-y-1">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenMobile(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[#5E7A5D] text-white"
                      : "text-stone-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-stone-300 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Lihat Web Profil</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-300 hover:bg-red-500/20 hover:text-red-200 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </aside>

      {/* Area Konten CMS */}
      <main className="flex-1 p-4 md:p-8 max-w-5xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}