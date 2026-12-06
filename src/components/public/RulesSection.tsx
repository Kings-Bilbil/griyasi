"use client";

import { useState } from "react";

interface RuleCategory {
  id: string;
  title: string;
  subtitle: string;
  rules: string[];
}

const RULE_CATEGORIES: RuleCategory[] = [
  {
    id: "umum",
    title: "Aturan Umum",
    subtitle: "Akses dan persyaratan dasar · 6 aturan",
    rules: [
      "Akses 24 jam",
      "Bukan kost bebas",
      "Khusus mahasiswa",
      "Khusus karyawan",
      "Wajib sertakan KTP saat pengajuan sewa",
      "Wajib lampirkan KTP saat check-in (sewa harian)",
    ],
  },
  {
    id: "tamu",
    title: "Aturan Tamu",
    subtitle: "Kunjungan dan menginap · 2 aturan",
    rules: ["Tamu bebas berkunjung", "Tamu menginap dikenakan biaya"],
  },
  {
    id: "penghuni",
    title: "Aturan Penghuni",
    subtitle: "Kapasitas dan penggunaan kamar · 3 aturan",
    rules: [
      "Maksimal 2 orang",
      "Boleh pasutri",
      "Kamar hanya bagi penyewa",
    ],
  },
  {
    id: "lainnya",
    title: "Aturan Lainnya",
    subtitle: "Biaya dan kerusakan · 2 aturan",
    rules: ["Harga sudah termasuk listrik", "Denda kerusakan barang kost"],
  },
];

export default function RulesSection() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  function toggleCard(id: string) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section
      id="peraturan"
      className="scroll-mt-[76px] md:scroll-mt-[88px] min-h-[calc(100svh-76px)] md:min-h-[calc(100svh-88px)] flex flex-col justify-center bg-[#EDEDEB] py-14 md:py-[72px]"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-[90px]">
        {/* Header Section */}
        <div className="max-w-[640px] space-y-4">
          <h2 className="font-afacad font-bold text-[36px] sm:text-[52px] leading-[1.08] text-[#1A1A1A]">
            Aturan sederhana supaya semua nyaman
          </h2>
          <p className="font-afacad font-normal text-[18px] sm:text-[23px] leading-[30px] text-[#555555]">
            Kosan dengan fasilitas selengkap hotel dengan harga bersahabat. Klik kartu untuk melihat semua aturannya.
          </p>
        </div>

        {/* Grid 2x2 Kartu Aturan */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {RULE_CATEGORIES.map((cat) => {
            const expanded = Boolean(openIds[cat.id]);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCard(cat.id)}
                aria-expanded={expanded}
                className="bg-[#F26A1B] hover:bg-[#ea6315] rounded-[28px] p-6 sm:p-[32px] w-full text-left flex flex-col transition-colors duration-200 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4 w-full">
                  <div className="space-y-1 text-[#1A1A1A]">
                    <h3 className="font-afacad font-bold text-[24px] sm:text-[28px] leading-[34px]">
                      {cat.title}
                    </h3>
                    <p className="font-flux text-[15px] leading-[22px]">
                      {cat.subtitle}
                    </p>
                  </div>
                  <img
                    src="/figma/rule-chevron-down.svg"
                    alt=""
                    className={`size-[44px] shrink-0 transition-transform duration-300 ease-out ${
                      expanded ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </div>

                <div
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out w-full ${
                    expanded
                      ? "grid-rows-[1fr] opacity-100 mt-[20px]"
                      : "grid-rows-[0fr] opacity-0 mt-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="flex flex-wrap gap-[10px] w-full pt-0.5">
                      {cat.rules.map((rule, idx) => (
                        <span
                          key={idx}
                          className="bg-white rounded-full px-[20px] py-[12px] font-flux font-semibold text-[15px] leading-[20px] text-[#1A1A1A]"
                        >
                          {rule}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
