import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#F6F2E8] flex items-center justify-center px-6 py-12 text-center">
      <div className="max-w-[460px] w-full bg-white rounded-[28px] p-8 sm:p-10 shadow-sm space-y-5">
        <div className="flex justify-center">
          <img
            src="/figma/logo-griya-si.png"
            alt="Griya SI Kost dan Homestay"
            className="w-[140px] h-auto object-contain"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-afacad font-bold text-[30px] sm:text-[34px] leading-[1.15] text-[#1A1A1A]">
            Halaman tidak ditemukan
          </h1>
          <p className="font-flux text-[16px] leading-[24px] text-[#555555]">
            Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
          </p>
        </div>

        <div className="pt-1 flex justify-center">
          <Link
            href="/"
            className="min-h-[44px] px-7 py-2.5 rounded-full bg-[#E07A1F] hover:bg-[#cf6d17] text-white font-afacad font-semibold text-[18px] inline-flex items-center justify-center transition"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
