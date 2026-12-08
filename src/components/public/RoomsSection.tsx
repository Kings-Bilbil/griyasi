"use client";

import { useCallback, useState } from "react";
import { formatRupiah } from "@/lib/utils/format";
import RoomDetailModal from "./RoomDetailModal";
import ScrollReveal from "./ScrollReveal";

const prefetchedUrls = new Set<string>();

function prefetchImageUrl(url: string | null | undefined) {
  if (!url || typeof window === "undefined" || prefetchedUrls.has(url)) return;
  prefetchedUrls.add(url);
  const img = new window.Image();
  img.decoding = "async";
  img.src = url;
}

export interface PublicRoomImage {
  id: number;
  imageUrl: string;
  detailImageUrl?: string | null;
  altText: string | null;
  isCover: boolean;
}

export interface PublicFacility {
  id: number;
  name: string;
  iconKey: string;
  scope: "KAMAR" | "BERSAMA";
}

export interface PublicRoom {
  id: number;
  name: string;
  roomSize: string;
  priceMonthly: number;
  priceDaily: number | null;
  priceYearly: number | null;
  rentalTerms: string;
  description: string;
  images: PublicRoomImage[];
  facilities: PublicFacility[];
}

export default function RoomsSection({
  rooms,
  sharedFacilities,
  whatsappNumber,
  waRoomTemplate,
}: {
  rooms: PublicRoom[];
  sharedFacilities: PublicFacility[];
  whatsappNumber: string;
  waRoomTemplate: string;
}) {
  const [selectedRoom, setSelectedRoom] = useState<PublicRoom | null>(null);

  const prefetchRoomDetails = useCallback((room: PublicRoom) => {
    const sorted = [...room.images].sort(
      (a, b) => Number(b.isCover) - Number(a.isCover)
    );
    for (const img of sorted.slice(0, 4)) {
      prefetchImageUrl(img.detailImageUrl || img.imageUrl);
    }
  }, []);

  return (
    <section
      id="kamar"
      className="scroll-mt-[84px] md:scroll-mt-[96px] bg-white py-14 md:py-[72px]"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-[90px]">
        {/* Header Section Rata Tengah */}
        <ScrollReveal>
          <div className="text-center space-y-3">
            <h2 className="font-afacad font-bold text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.08] text-[#1A1A1A]">
              Tipe Kamar <span className="text-[#E07A1F]">Kost</span>
            </h2>
            <p className="font-afacad font-normal text-[18px] sm:text-[24px] leading-[29px] text-[#3A3A3A]">
              Menerima kost harian (minimal 3 hari), bulanan, dan tahunan. Klik kamar untuk melihat detail.
            </p>
          </div>
        </ScrollReveal>

        {/* Grid Kartu Kamar */}
        {rooms.length === 0 ? (
          <div className="mt-10 rounded-[24px] bg-[#F6F2E8] p-8 text-center">
            <p className="font-afacad text-[18px] sm:text-[20px] text-[#555555]">
              Informasi tipe kamar sedang diperbarui. Hubungi pengelola lewat WhatsApp untuk ketersediaan terbaru.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {rooms.map((room, idx) => {
              const cover =
                room.images.find((img) => img.isCover) || room.images[0];
              const previewFacilities = room.facilities.slice(0, 5);

              return (
                <ScrollReveal
                  key={room.id}
                  delay={idx * 100}
                  className="flex flex-col"
                >
                  <button
                    type="button"
                    onMouseEnter={() => prefetchRoomDetails(room)}
                    onFocus={() => prefetchRoomDetails(room)}
                    onTouchStart={() => prefetchRoomDetails(room)}
                    onClick={() => setSelectedRoom(room)}
                    className="group bg-white rounded-[28px] overflow-hidden border-[5px] border-[#E07A1F] hover:shadow-xl transition text-left flex flex-col flex-1 cursor-pointer"
                  >
                    {/* Foto Cover */}
                    <div className="w-full h-[240px] sm:h-[300px] bg-[#EDEDEB] overflow-hidden flex items-center justify-center">
                      {cover ? (
                        <img
                          src={cover.imageUrl}
                          alt={cover.altText || room.name}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                        />
                      ) : (
                        <span className="font-afacad text-[16px] text-[#3A3A3A]">
                          [Foto {room.name}]
                        </span>
                      )}
                    </div>

                    {/* Konten Kartu */}
                    <div className="p-6 sm:p-[28px] flex-1 w-full flex flex-col justify-between gap-[20px]">
                      <div className="space-y-[20px]">
                        {/* Nama & Harga */}
                        <div className="space-y-2">
                          <h3 className="font-afacad font-bold text-[25px] leading-[29px] text-[#1A1A1A]">
                            {room.name}
                          </h3>

                          <p className="font-afacad text-[20px] leading-[26px] text-[#666660]">
                            Mulai dari{" "}
                            <span className="font-bold text-[#E07A1F]">
                              {formatRupiah(room.priceMonthly)}
                            </span>{" "}
                            / bulan
                          </p>
                        </div>

                        {/* Preview Fasilitas 2 Kolom */}
                        {previewFacilities.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 min-h-[92px] content-start">
                            {previewFacilities.map((fac) => (
                              <div key={fac.id} className="flex items-center gap-2">
                                <img
                                  src="/figma/orange-check.svg"
                                  alt=""
                                  className="w-4 h-6 shrink-0"
                                />
                                <span className="font-afacad text-[18px] leading-[23px] text-[#666660]">
                                  {fac.name}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Divider & Lihat Detail */}
                      <div className="space-y-[20px]">
                        <div className="h-px w-full bg-[#E6E6E2]" />
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-afacad font-bold text-[20px] leading-[23px] text-[#1A1A1A]">
                            Lihat Detail
                          </span>
                          <img
                            src="/figma/black-circle-arrow.svg"
                            alt=""
                            className="size-[44px] shrink-0 group-hover:translate-x-0.5 transition"
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Detail Kamar */}
      {selectedRoom && (
        <RoomDetailModal
          room={selectedRoom}
          sharedFacilities={sharedFacilities}
          whatsappNumber={whatsappNumber}
          waRoomTemplate={waRoomTemplate}
          onClose={() => setSelectedRoom(null)}
        />
      )}
    </section>
  );
}
