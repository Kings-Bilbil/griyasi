"use client";

import { useEffect, useState } from "react";
import { formatRupiah, buildRoomWhatsAppUrl } from "@/lib/utils/format";
import type { PublicFacility, PublicRoom } from "./RoomsSection";

export default function RoomDetailModal({
  room,
  sharedFacilities,
  whatsappNumber,
  waRoomTemplate,
  onClose,
}: {
  room: PublicRoom;
  sharedFacilities: PublicFacility[];
  whatsappNumber: string;
  waRoomTemplate: string;
  onClose: () => void;
}) {
  const sortedImages = [...room.images].sort(
    (a, b) => Number(b.isCover) - Number(a.isCover)
  );
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    for (const img of sortedImages) {
      const targetUrl = img.detailImageUrl || img.imageUrl;
      if (!targetUrl) continue;
      const preloader = new window.Image();
      preloader.decoding = "async";
      preloader.src = targetUrl;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const activeImage = sortedImages[selectedIndex] || sortedImages[0];
  const waUrl = buildRoomWhatsAppUrl(whatsappNumber, waRoomTemplate, room.name);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${room.name}`}
    >
      <div
        className="bg-white rounded-[28px] md:rounded-[32px] max-w-[1040px] w-full max-h-[92vh] overflow-hidden flex flex-col lg:h-[min(86vh,720px)] relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tombol Tutup (Tetap diam di pojok kanan atas pada mobile & desktop) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail kamar"
          className="absolute right-4 top-4 sm:right-5 sm:top-5 size-[40px] rounded-full bg-[#EDEDEB] hover:bg-[#e0e0dc] flex items-center justify-center text-[24px] leading-none text-[#1A1A1A] transition cursor-pointer z-20"
        >
          ×
        </button>

        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden p-6 md:p-[32px] lg:flex lg:flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] xl:grid-cols-[472px_1fr] gap-6 lg:gap-8 lg:flex-1 lg:min-h-0 lg:items-stretch">
          {/* Kiri: Galeri Multi-Foto (Tetap diam saat desktop, hanya spesifikasi yang di-scroll) */}
          <div className="flex flex-col gap-3 lg:h-full lg:min-h-0">
            <div className="w-full h-[260px] sm:h-[360px] lg:h-auto lg:flex-1 lg:min-h-0 rounded-[20px] bg-[#EDEDEB] overflow-hidden flex items-center justify-center">
              {activeImage ? (
                <img
                  src={activeImage.detailImageUrl || activeImage.imageUrl}
                  alt={activeImage.altText || room.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-flux text-[16px] text-[#555555]">
                  Foto {room.name}
                </span>
              )}
            </div>

            {sortedImages.length > 0 && (
              <div className="grid grid-cols-4 gap-2 shrink-0 lg:max-h-[172px] lg:overflow-y-auto lg:pr-1">
                {sortedImages.map((img, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className={`h-[64px] sm:h-[80px] rounded-[12px] overflow-hidden bg-[#EDEDEB] transition cursor-pointer ${
                        active
                          ? "border-2 border-[#F26A1B]"
                          : "border border-transparent opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img.detailImageUrl || img.imageUrl}
                        alt={img.altText || `${room.name} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Kanan: Informasi Kamar (Area scroll tersendiri di desktop) */}
          <div className="space-y-4 lg:h-full lg:overflow-y-auto lg:pr-3 pb-1">
            <div>
              <h3 className="font-flux font-extrabold text-[32px] sm:text-[40px] leading-[1.15] text-[#1A1A1A] pr-12">
                {room.name}
              </h3>
              <p className="font-flux text-[18px] leading-[24px] text-[#555555] mt-0.5">
                Ukuran [{room.roomSize}]
              </p>
            </div>

            {/* Fasilitas Kamar */}
            {room.facilities.length > 0 && (
              <div className="space-y-2 pt-1">
                <h4 className="font-flux font-semibold text-[20px] leading-[26px] text-[#1A1A1A]">
                  Fasilitas kamar
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                  {room.facilities.map((fac) => (
                    <div key={fac.id} className="flex items-center gap-1.5">
                      <span className="font-flux font-semibold text-[17px] text-[#F26A1B]">
                        ✓
                      </span>
                      <span className="font-flux text-[16px] leading-[21px] text-[#1A1A1A]">
                        {fac.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fasilitas Bersama */}
            {sharedFacilities.length > 0 && (
              <div className="space-y-2 pt-1">
                <h4 className="font-flux font-semibold text-[20px] leading-[26px] text-[#1A1A1A]">
                  Fasilitas bersama
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                  {sharedFacilities.map((fac) => (
                    <div key={fac.id} className="flex items-center gap-1.5">
                      <span className="font-flux font-semibold text-[17px] text-[#F26A1B]">
                        ✓
                      </span>
                      <span className="font-flux text-[16px] leading-[21px] text-[#1A1A1A]">
                        {fac.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rincian Tarif Sewa */}
            <div className="space-y-2 pt-1">
              <h4 className="font-flux font-semibold text-[20px] leading-[26px] text-[#1A1A1A]">
                Rincian Tarif Sewa
              </h4>

              <div className="divide-y divide-[#E6E6E2] border-b border-[#E6E6E2]">
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-flux text-[18px] leading-[23px] text-[#1A1A1A]">
                      Harian
                    </p>
                    <p className="font-flux text-[13px] leading-[17px] text-[#666660]">
                      Minimal 3 hari
                    </p>
                  </div>
                  <p className="font-flux text-[17px] text-[#555555]">
                    {room.priceDaily
                      ? formatRupiah(room.priceDaily)
                      : "Hubungi pengelola"}
                  </p>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <p className="font-flux text-[18px] leading-[23px] text-[#1A1A1A]">
                    Bulanan
                  </p>
                  <p className="font-flux font-extrabold text-[22px] leading-[29px] text-[#F26A1B]">
                    {formatRupiah(room.priceMonthly)}
                  </p>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <p className="font-flux text-[18px] leading-[23px] text-[#1A1A1A]">
                    Tahunan
                  </p>
                  <p className="font-flux text-[17px] text-[#555555]">
                    {room.priceYearly
                      ? formatRupiah(room.priceYearly)
                      : "Hubungi pengelola"}
                  </p>
                </div>
              </div>
            </div>

            {/* Tombol WA */}
            <div className="pt-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-[52px] rounded-[12px] bg-[#F26A1B] hover:bg-[#e15e12] text-[#1A1A1A] font-flux font-semibold text-[18px] leading-[24px] flex items-center justify-center gap-2.5 transition shadow-sm"
              >
                <img
                  src="/figma/wa-icon-black.svg"
                  alt=""
                  className="size-[22px] shrink-0"
                />
                <span>Chat WA Jika Minat</span>
              </a>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
