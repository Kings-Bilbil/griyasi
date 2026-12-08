"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BedDouble,
  ClipboardCheck,
  Home,
  KeyRound,
  Menu,
  Phone,
  Star,
} from "lucide-react";

const MENU_ITEMS = [
  {
    href: "/admin/beranda",
    label: "Beranda & Tentang Kami",
    Icon: Home,
  },
  {
    href: "/admin/kamar",
    label: "Tipe Kamar & Fasilitas",
    Icon: BedDouble,
  },
  {
    href: "/admin/ulasan",
    label: "Kelola Ulasan",
    Icon: Star,
  },
  {
    href: "/admin/peraturan",
    label: "Kelola Peraturan",
    Icon: ClipboardCheck,
  },
  {
    href: "/admin/kontak",
    label: "Kontak & Footer",
    Icon: Phone,
  },
] as const;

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
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);
  const [optimisticNav, setOptimisticNav] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  const avatarLetter = (adminName.trim()[0] || "A").toUpperCase();
  const effectivePath =
    optimisticNav && pathname === optimisticNav.from
      ? optimisticNav.to
      : pathname;
  const isPasswordPage = effectivePath.startsWith("/admin/ganti-password");
  const activeIndex = MENU_ITEMS.findIndex((item) =>
    effectivePath.startsWith(item.href)
  );

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (
        desktopMenuRef.current &&
        !desktopMenuRef.current.contains(target)
      ) {
        setAccountOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(target)) {
        setMobileAccountOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAccountOpen(false);
        setMobileAccountOpen(false);
        setOpenMobile(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!openMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [openMobile]);

  async function handleLogout() {
    setAccountOpen(false);
    setMobileAccountOpen(false);
    setOpenMobile(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* tetap arahkan ke login */
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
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
            aria-expanded={openMobile}
            aria-controls="mobile-cms-drawer"
            className="p-2 rounded-lg hover:bg-white/15 transition cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-afacad font-bold text-[22px] leading-none">
            Griya SI CMS
          </span>
        </div>

        <div className="relative" ref={mobileMenuRef}>
          <button
            type="button"
            onClick={() => setMobileAccountOpen((prev) => !prev)}
            title={adminName}
            aria-label="Menu akun admin"
            aria-expanded={mobileAccountOpen}
            className="size-[36px] rounded-full bg-white text-[#F26A1B] font-afacad font-bold text-[18px] flex items-center justify-center shrink-0 cursor-pointer"
          >
            {avatarLetter}
          </button>

          {mobileAccountOpen && (
            <div className="cms-dropdown-enter absolute right-0 mt-2 w-[220px] rounded-[18px] bg-white shadow-xl border border-[#ECECE8] p-[9px] space-y-1 z-50">
              <Link
                href="/admin/ganti-password"
                onClick={() => {
                  setOptimisticNav({
                    from: pathname,
                    to: "/admin/ganti-password",
                  });
                  setMobileAccountOpen(false);
                }}
                className={`flex items-center gap-[10px] h-[46px] px-[12px] rounded-[12px] font-flux text-[16px] transition ${
                  isPasswordPage
                    ? "bg-[#FEF0E7] text-[#1A1A1A] font-semibold"
                    : "text-[#1A1A1A] hover:bg-[#FEF0E7]/70 font-medium"
                }`}
              >
                <KeyRound className="size-[18px] text-[#E07A1F] shrink-0" />
                <span>Ganti Password</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center h-[46px] px-[12px] rounded-[12px] font-flux font-medium text-[16px] text-[#D92D20] hover:bg-[#FEF3F2] transition text-left cursor-pointer"
              >
                Keluar (Logout)
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Slide-Over Drawer (Selalu terpasang dengan transisi slide smooth & tanpa scroll) */}
      <div
        id="mobile-cms-drawer"
        aria-hidden={!openMobile}
        className={`md:hidden fixed inset-0 z-50 flex transition-[visibility] duration-300 ${
          openMobile
            ? "visible pointer-events-auto"
            : "invisible pointer-events-none"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
            openMobile ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpenMobile(false)}
        />
        <aside
          className={`relative z-10 w-[292px] max-w-[82vw] h-[100dvh] bg-[#F26A1B] rounded-r-[28px] px-5 py-5 flex flex-col justify-between overflow-hidden overscroll-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            openMobile ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="shrink-0">
            <div className="flex items-start justify-between gap-2 text-white">
              <img
                src="/figma/logo-griya-si.png"
                alt="Griya SI Kost dan Homestay"
                className="w-[114px] h-auto object-contain"
              />
              <button
                type="button"
                tabIndex={openMobile ? 0 : -1}
                onClick={() => setOpenMobile(false)}
                aria-label="Tutup menu"
                className="size-[44px] -mr-1.5 rounded-full hover:bg-white/15 flex items-center justify-center transition cursor-pointer"
              >
                <img src="/figma/cms-close.svg" alt="" className="size-6" />
              </button>
            </div>

            <nav className="mt-5 space-y-1.5">
              {MENU_ITEMS.map((item) => {
                const active = effectivePath.startsWith(item.href);
                const IconComponent = item.Icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    tabIndex={openMobile ? 0 : -1}
                    onClick={() => {
                      setOptimisticNav({ from: pathname, to: item.href });
                      setOpenMobile(false);
                    }}
                    className={`flex items-center gap-[10px] h-[44px] px-4 rounded-full text-[16px] font-afacad transition-colors duration-200 ${
                      active
                        ? "bg-white text-[#C2410C] font-bold"
                        : "text-white font-medium hover:bg-white/15"
                    }`}
                  >
                    <IconComponent
                      className={`size-[19px] shrink-0 ${
                        active ? "text-[#C2410C]" : "text-white"
                      }`}
                      strokeWidth={1.9}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex-1 min-h-0 flex items-end justify-center overflow-hidden my-2">
            <SidebarIllustration className="h-full max-h-[210px] w-auto aspect-[250/310]" />
          </div>

          <div className="shrink-0 pt-3 border-t border-white/80 space-y-1">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={openMobile ? 0 : -1}
              onClick={() => setOpenMobile(false)}
              className="flex items-center min-h-[44px] font-afacad font-medium text-[17px] text-white hover:underline"
            >
              Lihat Web Profil ↗
            </Link>
            <button
              type="button"
              tabIndex={openMobile ? 0 : -1}
              onClick={handleLogout}
              className="w-full flex items-center min-h-[44px] font-afacad font-medium text-[17px] text-white hover:underline cursor-pointer text-left"
            >
              Keluar (Logout)
            </button>
          </div>
        </aside>
      </div>

      {/* Wadah Utama Desktop (Full-bleed Orange Frame + Fixed Sidebar) */}
      <div className="flex-1 flex flex-col md:flex-row md:bg-[#F26A1B] md:h-screen md:overflow-hidden">
        {/* Sidebar Desktop (272px) */}
        <aside className="hidden md:flex md:w-[272px] shrink-0 flex-col pl-[18px] py-[20px] h-full overflow-y-auto no-scrollbar">
          <div className="shrink-0">
            <div className="pl-[14px] pt-[8px]">
              <img
                src="/figma/logo-griya-si.png"
                alt="Griya SI Kost dan Homestay"
                className="w-[125px] h-auto object-contain"
              />
            </div>

            {/* Navigasi Desktop dengan Sliding Active Cutout Indicator */}
            <nav className="relative mt-[22px] flex flex-col gap-[8px]">
              {/* Pil putih aktif meluncur mulus antar menu */}
              <div
                aria-hidden="true"
                style={{
                  transform: `translate3d(0, ${Math.max(0, activeIndex) * 56}px, 0)`,
                  opacity: activeIndex >= 0 ? 1 : 0,
                }}
                className="pointer-events-none absolute left-0 right-0 top-0 h-[48px] bg-white rounded-l-[24px] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              >
                <img
                  src="/figma/cms-sudut-atas.svg"
                  alt=""
                  className="absolute right-0 -top-[24px] size-[24px] select-none"
                />
                <img
                  src="/figma/cms-sudut-bawah.svg"
                  alt=""
                  className="absolute right-0 top-[48px] size-[24px] select-none"
                />
              </div>

              {MENU_ITEMS.map((item) => {
                const active = effectivePath.startsWith(item.href);
                const IconComponent = item.Icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={() =>
                      setOptimisticNav({ from: pathname, to: item.href })
                    }
                    className={`relative z-10 flex items-center gap-[10px] h-[48px] pl-[14px] rounded-l-[24px] font-afacad text-[17px] leading-[22px] transition-colors duration-300 ${
                      active
                        ? "text-[#C2410C] font-bold"
                        : "text-white font-medium hover:bg-white/10"
                    }`}
                  >
                    <IconComponent
                      className={`size-[20px] shrink-0 transition-colors duration-300 ${
                        active ? "text-[#C2410C]" : "text-white"
                      }`}
                      strokeWidth={1.9}
                    />
                    <span className="truncate pr-2">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-end mt-2">
            <div className="relative flex-1 min-h-[140px] w-full -ml-[18px]">
              <div className="absolute bottom-0 left-0 h-full max-h-[280px] max-w-[236px] aspect-[250/310]">
                <SidebarIllustration className="w-full h-full" />
              </div>
            </div>

            <div className="pl-[14px] pr-[24px] space-y-4 shrink-0 pt-2">
              <div className="h-px w-full bg-white/90" />
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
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
          <div className="flex-1 min-w-0 bg-white md:rounded-[28px] md:p-[20px] flex flex-col gap-[20px] md:h-full md:overflow-hidden relative">
            {/* Top Bar Desktop — Pill Profil Kiri + Dropdown Akun */}
            <div
              className="hidden md:flex items-center justify-start h-[48px] gap-4 shrink-0 relative"
              ref={desktopMenuRef}
            >
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className="bg-[#F5F5F3] hover:bg-[#ECECE8] h-[48px] rounded-full pl-[6px] pr-[18px] inline-flex items-center gap-[10px] transition cursor-pointer"
              >
                <span className="size-[36px] rounded-full bg-[#F26A1B] text-white font-afacad font-bold text-[19px] flex items-center justify-center shrink-0">
                  {avatarLetter}
                </span>
                <span className="font-afacad font-medium text-[17px] leading-[22px] text-[#1A1A1A] whitespace-nowrap">
                  Halo, {adminName}
                </span>
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="cms-dropdown-enter absolute left-[205px] top-0 w-[220px] rounded-[18px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)] border border-[#ECECE8] p-[9px] space-y-1 z-40"
                >
                  <Link
                    href="/admin/ganti-password"
                    role="menuitem"
                    onClick={() => {
                      setOptimisticNav({
                        from: pathname,
                        to: "/admin/ganti-password",
                      });
                      setAccountOpen(false);
                    }}
                    className={`flex items-center gap-[10px] h-[46px] px-[12px] rounded-[12px] font-flux text-[16px] leading-[22px] transition ${
                      isPasswordPage
                        ? "bg-[#FEF0E7] text-[#1A1A1A] font-semibold"
                        : "text-[#1A1A1A] hover:bg-[#FEF0E7]/75 font-medium"
                    }`}
                  >
                    <KeyRound className="size-[18px] text-[#E07A1F] shrink-0" />
                    <span>Ganti Password</span>
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center h-[46px] px-[12px] rounded-[12px] font-flux font-medium text-[16px] leading-[22px] text-[#D92D20] hover:bg-[#FEF3F2] transition text-left cursor-pointer"
                  >
                    Keluar (Logout)
                  </button>
                </div>
              )}
            </div>

            {/* Wadah Konten Halaman (#F5F5F3, scroll terpisah dengan transisi masuk halus) */}
            <main
              ref={mainRef}
              className="flex-1 bg-[#F5F5F3] md:rounded-[24px] p-4 sm:p-6 md:p-[28px] md:overflow-y-auto"
            >
              <div key={pathname} className="cms-panel-enter">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
