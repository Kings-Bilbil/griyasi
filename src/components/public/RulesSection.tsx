"use client";

import { useState } from "react";
import { RULE_COLOR_META, type RuleCategoryDTO } from "@/lib/rules-repo";
import ScrollReveal from "./ScrollReveal";

export default function RulesSection({
  categories,
}: {
  categories: RuleCategoryDTO[];
}) {
  const [openIds, setOpenIds] = useState<Record<number, boolean>>({});

  if (categories.length === 0) return null;

  function toggleCard(id: number) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section
      id="peraturan"
      className="scroll-mt-[84px] md:scroll-mt-[96px] bg-white py-14 md:py-[72px]"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-[90px]">
        {/* Header Section Rata Tengah */}
        <ScrollReveal>
          <div className="max-w-[1060px] mx-auto text-center space-y-3">
            <h2 className="font-afacad font-bold text-[36px] sm:text-[52px] lg:text-[64px] leading-[1.08] tracking-[-0.01em] text-[#1A1A1A]">
              Aturan <span className="text-[#E07A1F]">sederhana</span> supaya semua nyaman
            </h2>
            <p className="font-afacad font-normal text-[18px] sm:text-[24px] leading-[30px] text-[#555555]">
              Kosan dengan fasilitas selengkap hotel dengan harga bersahabat. Klik kartu untuk melihat semua aturannya.
            </p>
          </div>
        </ScrollReveal>

        {/* Grid 2x2 Kartu Aturan */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {categories.map((cat, idx) => {
            const expanded = Boolean(openIds[cat.id]);
            const meta = RULE_COLOR_META[cat.colorKey];

            return (
              <ScrollReveal key={cat.id} delay={idx * 80}>
                <button
                  type="button"
                  onClick={() => toggleCard(cat.id)}
                  aria-expanded={expanded}
                  className={`${meta.cardBg} ${meta.cardHoverBg} rounded-[28px] p-6 sm:p-[32px] w-full text-left flex flex-col transition-colors duration-200 cursor-pointer`}
                >
                <div className="flex items-start justify-between gap-4 w-full">
                  <div className="space-y-1 text-[#1A1A1A]">
                    <h3 className="font-afacad font-bold text-[26px] sm:text-[30px] leading-[34px]">
                      {cat.name}
                    </h3>
                    <p className="font-flux text-[16px] sm:text-[18px] leading-[22px]">
                      {cat.shortDesc} · {cat.rules.length} aturan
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
                    {cat.rules.length > 0 ? (
                      <div className="flex flex-wrap gap-[10px] w-full pt-0.5">
                        {cat.rules.map((rule) => (
                          <span
                            key={rule.id}
                            className="bg-white rounded-full px-[20px] py-[12px] font-flux font-semibold text-[15px] leading-[20px] text-[#1A1A1A]"
                          >
                            {rule.content}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="font-flux text-[15px] text-[#1A1A1A]/75">
                        Belum ada rincian aturan di kategori ini.
                      </p>
                    )}
                  </div>
                </div>
                </button>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
