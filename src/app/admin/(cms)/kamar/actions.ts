"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { roomSchema } from "@/lib/validations/cms";
import { slugify } from "@/lib/utils/format";

export async function saveRoom(roomId: number | null, input: unknown) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  const parsed = roomSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Data kamar tidak valid." };
  }

  const { facilityIds, images, ...roomData } = parsed.data;
  const baseSlug = slugify(roomData.name);

  // Pastikan minimal ada 1 foto yang ditandai sebagai cover
  const hasCover = images.some((img) => img.isCover);
  const normalizedImages = images.map((img, idx) => ({
    imageUrl: img.imageUrl,
    altText: img.altText || roomData.name,
    isCover: hasCover ? img.isCover : idx === 0,
    sortOrder: idx + 1,
  }));

  try {
    if (roomId) {
      // Mode Edit: gunakan $transaction agar hapus & simpan ulang foto/fasilitas aman (atomic)
      await prisma.$transaction([
        prisma.roomImage.deleteMany({ where: { roomId } }),
        prisma.roomFacility.deleteMany({ where: { roomId } }),
        prisma.room.update({
          where: { id: roomId },
          data: {
            ...roomData,
            images: { create: normalizedImages },
            facilities: {
              create: facilityIds.map((facilityId) => ({ facilityId })),
            },
          },
        }),
      ]);
    } else {
      // Mode Tambah Baru
      const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
      await prisma.room.create({
        data: {
          ...roomData,
          slug,
          images: { create: normalizedImages },
          facilities: {
            create: facilityIds.map((facilityId) => ({ facilityId })),
          },
        },
      });
    }

    revalidatePath("/");
    revalidatePath("/admin/kamar");
    return { success: true };
  } catch (error) {
    console.error("saveRoom error:", error);
    return { error: "Gagal menyimpan data kamar." };
  }
}

export async function deleteRoom(roomId: number) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  await prisma.room.delete({ where: { id: roomId } });
  revalidatePath("/");
  revalidatePath("/admin/kamar");
  return { success: true };
}

export async function createFacility(
  name: string,
  iconKey: string,
  scope: "KAMAR" | "BERSAMA"
) {
  const session = await getAdminSession();
  if (!session) return { error: "Unauthorized" };

  const cleanName = name.trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    return { error: "Nama fasilitas harus 2–100 karakter." };
  }
  if (scope !== "KAMAR" && scope !== "BERSAMA") {
    return { error: "Kategori fasilitas tidak valid." };
  }

  await prisma.facility.create({
    data: { name: cleanName, iconKey: iconKey || "Check", scope },
  });

  revalidatePath("/");
  revalidatePath("/admin/kamar");
  return { success: true };
}

export async function deleteFacility(facilityId: number) {
  const session = await getAdminSession();
  if (!session) return { error: "Unauthorized" };

  await prisma.facility.delete({ where: { id: facilityId } });
  revalidatePath("/");
  revalidatePath("/admin/kamar");
  return { success: true };
}