import {
  Wind,
  Fan,
  BedDouble,
  LampDesk,
  Bath,
  Wifi,
  Utensils,
  Car,
  Sun,
  Check,
  Maximize2,
  MessageCircle,
  CalendarDays,
} from "lucide-react";
import RoomCardSlider, { type PublicRoomImage } from "./RoomCardSlider";
import { formatRupiah, buildRoomWhatsAppUrl } from "@/lib/utils/format";

const FACILITY_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  Wind,
  Fan,
  BedDouble,
  LampDesk,
  Bath,
  Wifi,
  Utensils,
  Car,
  Sun,
  Check,
};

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
  return (
    <section id="kamar" className="py-16 md:py-20 bg-[#FDF6EC]">
      <div className="max-w-6xl mx-auto px-4 space-y-10">
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#C97A4B]">
            Pilihan Hunian
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#22302B]">
            Tipe Kamar, Harga & Fasilitas
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            Menerima sewa harian (minimal 3 hari), bulanan, hingga tahunan sesuai kebutuhan Anda.
          </p>
        </div>

        {/* Grid Kartu Tipe Kamar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {rooms.map((room) => {
            const waUrl = buildRoomWhatsAppUrl(
              whatsappNumber,
              waRoomTemplate,
              room.name
            );

            return (
              <article
                key={room.id}
                className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm flex flex-col"
              >
                <RoomCardSlider images={room.images} roomName={room.name} />

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    {/* Nama & Ukuran */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-bold text-[#22302B]">
                          {room.name}
                        </h3>
                        <p className="inline-flex items-center gap-1.5 text-xs text-stone-500 mt-1">
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Ukuran {room.roomSize}</span>
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="block text-[11px] text-stone-500">
                          Mulai dari
                        </span>
                        <span className="text-xl font-extrabold text-[#5E7A5D]">
                          {formatRupiah(room.priceMonthly)}
                        </span>
                        <span className="text-xs text-stone-500"> / bulan</span>
                      </div>
                    </div>

                    {/* Opsi Harga Harian / Tahunan & Ketentuan */}
                    <div className="rounded-lg bg-stone-50 border border-stone-200/80 px-3.5 py-2.5 text-xs text-stone-600 space-y-1">
                      <p className="inline-flex items-center gap-1.5 font-medium text-[#22302B]">
                        <CalendarDays className="w-3.5 h-3.5 text-[#C97A4B]" />
                        <span>{room.rentalTerms}</span>
                      </p>
                      {(room.priceDaily || room.priceYearly) && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5 text-stone-500">
                          {room.priceDaily && (
                            <span>Harian: {formatRupiah(room.priceDaily)}/hari</span>
                          )}
                          {room.priceYearly && (
                            <span>Tahunan: {formatRupiah(room.priceYearly)}/tahun</span>
                          )}
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-stone-600 leading-relaxed">
                      {room.description}
                    </p>

                    {/* Fasilitas Dalam Kamar */}
                    {room.facilities.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                          Fasilitas Dalam Kamar
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {room.facilities.map((fac) => {
                            const Icon = FACILITY_ICON_MAP[fac.iconKey] || Check;
                            return (
                              <span
                                key={fac.id}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF6EC] border border-stone-200 px-3 py-1 text-xs font-medium text-[#22302B]"
                              >
                                <Icon className="w-3.5 h-3.5 text-[#5E7A5D]" />
                                <span>{fac.name}</span>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tombol Minat WA */}
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5E7A5D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4c654b] transition"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat WA Jika Minat</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Blok Fasilitas Bersama */}
        {sharedFacilities.length > 0 && (
          <div className="rounded-2xl bg-white border border-stone-200 p-6 sm:p-8 space-y-4">
            <div className="text-center sm:text-left">
              <h3 className="text-lg font-bold text-[#22302B]">
                Fasilitas Bersama untuk Semua Penghuni
              </h3>
              <p className="text-sm text-stone-500 mt-0.5">
                Dapat digunakan bersama untuk menunjang kenyamanan tinggal sehari-hari.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {sharedFacilities.map((fac) => {
                const Icon = FACILITY_ICON_MAP[fac.iconKey] || Check;
                return (
                  <div
                    key={fac.id}
                    className="flex items-center gap-2.5 rounded-xl bg-[#FDF6EC] border border-stone-200/70 px-3.5 py-3 text-sm font-medium text-[#22302B]"
                  >
                    <Icon className="w-4 h-4 text-[#5E7A5D] shrink-0" />
                    <span>{fac.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
