import { prisma } from "@/lib/prisma";
import KamarManager from "./KamarManager";

export default async function AdminKamarPage() {
  const [rooms, facilities] = await prisma.$transaction([
    prisma.room.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        facilities: true,
      },
    }),
    prisma.facility.findMany({ orderBy: [{ scope: "asc" }, { sortOrder: "asc" }] }),
  ]);

  const formattedRooms = rooms.map((room) => ({
    id: room.id,
    name: room.name,
    roomSize: room.roomSize,
    priceMonthly: room.priceMonthly,
    priceDaily: room.priceDaily,
    priceYearly: room.priceYearly,
    rentalTerms: room.rentalTerms,
    description: room.description,
    isActive: room.isActive,
    facilityIds: room.facilities.map((f) => f.facilityId),
    images: room.images.map((img) => ({
      imageUrl: img.imageUrl,
      altText: img.altText || "",
      isCover: img.isCover,
    })),
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#22302B]">Tipe Kamar & Fasilitas</h1>
      <p className="text-sm text-stone-500 mt-1 mb-6">
        Kelola tipe kamar, harga sewa, multi-foto, serta fasilitas kamar & bersama.
      </p>

      <KamarManager rooms={formattedRooms} facilities={facilities} />
    </div>
  );
}