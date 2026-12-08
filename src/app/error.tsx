"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#F6F2E8] flex items-center justify-center px-6 py-12 text-center">
      <div className="max-w-[480px] w-full bg-white rounded-[28px] p-8 sm:p-10 shadow-sm space-y-5">
        <div className="flex justify-center">
          <img
            src="/figma/logo-griya-si.png"
            alt="Griya SI Kost dan Homestay"
            className="w-[140px] h-auto object-contain"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-afacad font-bold text-[28px] sm:text-[32px] leading-[1.15] text-[#1A1A1A]">
            Terjadi kendala saat memuat halaman
          </h1>
          <p className="font-flux text-[16px] leading-[24px] text-[#555555]">
            Koneksi ke server sedang bermasalah. Silakan coba lagi beberapa saat.
          </p>
        </div>

        <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto min-h-[44px] px-7 py-2.5 rounded-full bg-[#E07A1F] hover:bg-[#cf6d17] text-white font-afacad font-semibold text-[18px] inline-flex items-center justify-center transition cursor-pointer"
          >
            Muat Ulang
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto min-h-[44px] px-7 py-2.5 rounded-full border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] text-[#1A1A1A] font-afacad font-semibold text-[18px] inline-flex items-center justify-center transition"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
