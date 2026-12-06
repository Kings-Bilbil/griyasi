"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";

const MENU_ITEMS = [
  {
    href: "/admin/beranda",
    label: "Beranda & Tentang Kami",
    iconDefault: "/figma/cms-icon-beranda.svg",
    iconActive: "/figma/cms-icon-beranda-active.svg",
  },
  {
    href: "/admin/kamar",
    label: "Tipe Kamar & Fasilitas",
    iconDefault: "/figma/cms-icon-kamar.svg",
    iconActive: "/figma/cms-icon-kamar-active.svg",
  },
  {
    href: "/admin/ulasan",
    label: "Kelola Ulasan",
    iconDefault: "/figma/cms-icon-ulasan.svg",
    iconActive: "/figma/cms-icon-ulasan-active.svg",
  },
  {
    href: "/admin/kontak",
    label: "Kontak & Footer",
    iconDefault: "/figma/cms-icon-kontak.svg",
    iconActive: "/figma/cms-icon-kontak-active.svg",
  },
];

function SidebarIllustration({ className }: { className?: string }) {
  return (
    <div
      className={`relative pointer-events-none select-none ${className || ""}`}
      aria-hidden="true"
    >
      <img
        src="/figma/cms-lengkung-zaitun.svg"
        alt=""
        className="absolute inset-[6.76%_6.4%_25.88%_39.2%] w-[54.4%] h-[67.36%]"
      />
      <img
        src="/figma/cms-lingkaran-krim.svg"
        alt=""
        className="absolute inset-[11.76%_71.6%_71.76%_6%] w-[22.4%] h-[16.48%]"
      />
      <img
        src="/figma/cms-daun-sage.svg"
        alt=""
        className="absolute inset-[25.59%_1.6%_46.74%_64.61%] w-[33.79%] h-[27.67%]"
      />
      <img
        src="/figma/cms-rumah.svg"
        alt=""
        className="absolute inset-[33.24%_38%_14.12%_0] w-[62%] h-[52.64%]"
      />
      <img
        src="/figma/cms-kunci-oat.svg"
        alt=""
        className="absolute inset-[50.19%_3.8%_13.89%_52.44%] w-[43.76%] h-[35.92%] rotate-[35deg]"
      />
    </div>
  );
}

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

  const avatarLetter = (adminName.trim()[0] || "A").toUpperCase();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#EDEDEB] md:bg-[#F26A1B] flex flex-col md:h-screen md:overflow-hidden">
      {/* Mobile App Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[#F26A1B] h-[64px] px-4 flex items-center justify-between text-white shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            aria-label="Buka menu navigasi"
            className="p-1.5 rounded-lg hover:bg-white/15 transition cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-afacad font-bold text-[22px] leading-none">
            Griya SI CMS
          </span>
        </div>

        <div
          title={adminName}
          className="size-[36px] rounded-full bg-white text-[#F26A1B] font-afacad font-bold text-[18px] flex items-center justify-center shrink-0"
        >
          {avatarLetter}
        </div>
      </header>

      {/* Mobile Slide-Over Drawer (sesuai Figma 1:4330) */}
      {openMobile && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setOpenMobile(false)}
          />
          <aside className="relative z-10 w-[300px] max-w-[82vw] h-full bg-[#F26A1B] rounded-r-[28px] p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-start justify-between gap-2 text-white">
                <div>
                  <p className="font-afacad font-bold text-[30px] leading-[36px]">
                    Griya SI
                  </p>
                  <p className="font-flux text-[15px] leading-[20px] text-white/90">
                    CMS Admin
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenMobile(false)}
                  aria-label="Tutup menu"
                  className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
                >
                  <img src="/figma/cms-close.svg" alt="" className="size-6" />
                </button>
              </div>

              <nav className="mt-7 space-y-2">
                {MENU_ITEMS.map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      onClick={() => setOpenMobile(false)}
                      className={`flex items-center gap-[10px] h-[48px] px-4 rounded-full text-[17px] font-afacad transition ${
                        active
                          ? "bg-white text-[#C2410C] font-bold"
                          : "text-white font-medium hover:bg-white/15"
                      }`}
                    >
                      <img
                        src={active ? item.iconActive : item.iconDefault}
                        alt=""
                        className="size-[20px] shrink-0"
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6">
              <SidebarIllustration className="w-[210px] h-[240px] mx-auto" />

              <div className="pt-3 border-t border-white/80 space-y-3">
                <Link
                  href="/"
                  target="_blank"
                  onClick={() => setOpenMobile(false)}
                  className="block font-afacad font-medium text-[17px] text-white hover:underline"
                >
                  Lihat Web Profil ↗
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block font-afacad font-medium text-[17px] text-white hover:underline cursor-pointer"
                >
                  Keluar (Logout)
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Wadah Utama Desktop (Full-bleed Orange Frame + Fixed Sidebar) */}
      <div className="flex-1 flex flex-col md:flex-row md:bg-[#F26A1B] md:h-screen md:overflow-hidden">
        {/* Sidebar Desktop (272px, tetap/fixed tidak ikut scroll konten) */}
        <aside className="hidden md:flex md:w-[272px] shrink-0 flex-col pl-[18px] py-[20px] h-full overflow-y-auto no-scrollbar">
          <div className="shrink-0">
            <div className="pl-[14px] text-white">
              <h2 className="font-afacad font-bold text-[32px] leading-[40px]">
                Griya SI
              </h2>
              <p className="font-flux text-[15px] leading-[20px] text-white/90">
                CMS Admin
              </p>
            </div>

            <nav className="mt-[30px] flex flex-col gap-[8px]">
              {MENU_ITEMS.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    className={`relative flex items-center gap-[10px] h-[48px] pl-[14px] rounded-l-[24px] font-afacad text-[17px] leading-[22px] transition ${
                      active
                        ? "bg-white text-[#C2410C] font-bold"
                        : "text-white font-medium hover:bg-white/10"
                    }`}
                  >
                    <img
                      src={active ? item.iconActive : item.iconDefault}
                      alt=""
                      className="size-[20px] shrink-0"
                    />
                    <span className="truncate pr-2">{item.label}</span>

                    {active && (
                      <>
                        <img
                          src="/figma/cms-sudut-atas.svg"
                          alt=""
                          className="hidden md:block absolute right-0 -top-[24px] size-[24px] pointer-events-none select-none"
                        />
                        <img
                          src="/figma/cms-sudut-bawah.svg"
                          alt=""
                          className="hidden md:block absolute right-0 top-[48px] size-[24px] pointer-events-none select-none"
                        />
                      </>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-end mt-2">
            <div className="relative flex-1 min-h-[150px] w-full -ml-[18px]">
              <div className="absolute bottom-0 left-0 h-full max-h-[290px] max-w-[240px] aspect-[250/310]">
                <SidebarIllustration className="w-full h-full" />
              </div>
            </div>

            <div className="pl-[14px] pr-[24px] space-y-4 shrink-0 pt-2">
              <div className="h-px w-full bg-white/90" />
              <Link
                href="/"
                target="_blank"
                className="block font-afacad font-medium text-[17px] leading-[22px] text-white hover:underline"
              >
                Lihat Web Profil ↗
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="block font-afacad font-medium text-[17px] leading-[22px] text-white hover:underline cursor-pointer text-left w-full"
              >
                Keluar (Logout)
              </button>
            </div>
          </div>
        </aside>

        {/* Panel Utama Kanan */}
        <div className="flex-1 min-w-0 md:py-[12px] md:pr-[12px] flex md:h-full md:overflow-hidden">
          <div className="flex-1 min-w-0 bg-white md:rounded-[28px] md:p-[20px] flex flex-col gap-[20px] md:h-full md:overflow-hidden">
            {/* Top Bar Desktop */}
            <div className="hidden md:flex items-center justify-end h-[48px] gap-4 shrink-0">
              <div className="bg-[#F5F5F3] h-[48px] rounded-full pl-[6px] pr-[18px] inline-flex items-center gap-[10px]">
                <span className="size-[36px] rounded-full bg-[#F26A1B] text-white font-afacad font-bold text-[19px] flex items-center justify-center shrink-0">
                  {avatarLetter}
                </span>
                <span className="font-afacad font-medium text-[17px] leading-[22px] text-[#1A1A1A] whitespace-nowrap">
                  Halo, {adminName}
                </span>
              </div>
            </div>

            {/* Wadah Konten Halaman (#F5F5F3, scroll terpisah dari sidebar) */}
            <main className="flex-1 bg-[#F5F5F3] md:rounded-[24px] p-4 sm:p-6 md:p-[28px] md:overflow-y-auto">
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
