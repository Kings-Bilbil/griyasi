"use client";

import { useState } from "react";
import { formatRupiah } from "@/lib/utils/format";
import RoomDetailModal from "./RoomDetailModal";

export interface PublicRoomImage {
  id: number;
  imageUrl: string;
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

  return (
    <section
      id="kamar"
      className="scroll-mt-[76px] md:scroll-mt-[88px] min-h-[calc(100svh-76px)] md:min-h-[calc(100svh-88px)] flex flex-col justify-center bg-[#EDEDEB] py-14 md:py-[72px]"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 md:px-[90px]">
        {/* Header Section */}
        <div className="space-y-3">
          <h2 className="font-afacad font-bold text-[36px] sm:text-[48px] leading-[1.2] text-[#1A1A1A]">
            Tipe Kamar
          </h2>
          <p className="font-afacad font-normal text-[18px] sm:text-[22px] leading-[29px] text-[#666660]">
            Menerima kost harian (minimal 3 hari), bulanan, dan tahunan. Klik kamar untuk melihat detail.
          </p>
        </div>

        {/* Grid Kartu Kamar */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {rooms.map((room) => {
            const cover =
              room.images.find((img) => img.isCover) || room.images[0];
            const previewFacilities = room.facilities.slice(0, 5);

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setSelectedRoom(room)}
                className="group bg-white rounded-[28px] overflow-hidden border border-transparent hover:border-[#F26A1B] hover:shadow-lg transition text-left flex flex-col cursor-pointer"
              >
                {/* Foto Cover */}
                <div className="w-full h-[240px] sm:h-[300px] bg-[#DEDEDA] overflow-hidden flex items-center justify-center">
                  {cover ? (
                    <img
                      src={cover.imageUrl}
                      alt={cover.altText || room.name}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                    />
                  ) : (
                    <span className="font-afacad text-[16px] text-[#666660]">
                      [Foto {room.name}]
                    </span>
                  )}
                </div>

                {/* Konten Kartu */}
                <div className="p-6 sm:p-[28px] flex-1 w-full flex flex-col justify-between gap-[20px]">
                  <div className="space-y-[20px]">
                    {/* Nama & Ukuran + Harga */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-afacad font-bold text-[22px] leading-[29px] text-[#1A1A1A]">
                          {room.name}
                        </h3>
                        <span className="font-afacad text-[14px] leading-[18px] text-[#666660] shrink-0">
                          Ukuran [{room.roomSize}]
                        </span>
                      </div>

                      <p className="font-afacad text-[20px] leading-[26px] text-[#666660]">
                        Mulai dari{" "}
                        <span className="font-bold text-[#F26A1B]">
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
                      <span className="font-afacad font-bold text-[18px] leading-[23px] text-[#1A1A1A]">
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
            );
          })}
        </div>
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
