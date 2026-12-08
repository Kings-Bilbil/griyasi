import { getCachedAdminRoomsData } from "@/lib/cms-cache";
import KamarManager from "./KamarManager";

export default async function AdminKamarPage() {
  const [rooms, facilities] = await getCachedAdminRoomsData();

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
      detailImageUrl: img.detailImageUrl || null,
      altText: img.altText || "",
      isCover: img.isCover,
    })),
  }));

  return <KamarManager rooms={formattedRooms} facilities={facilities} />;
}