"use server";

import crypto from "crypto";
import { revalidatePath, updateTag } from "next/cache";
import { CMS_TAGS } from "@/lib/cms-cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { roomSchema } from "@/lib/validations/cms";
import { slugify } from "@/lib/utils/format";

export async function saveRoom(roomId: number | null, input: unknown) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (roomId !== null && (!Number.isInteger(roomId) || roomId <= 0)) {
    return { error: "ID kamar tidak valid." };
  }

  const parsed = roomSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Data kamar tidak valid." };
  }

  const { facilityIds, images, ...roomData } = parsed.data;
  const uniqueFacilityIds = Array.from(new Set(facilityIds));
  const baseSlug = slugify(roomData.name) || "kamar";

  // Pastikan minimal ada 1 foto yang ditandai sebagai cover
  const hasCover = images.some((img) => img.isCover);
  const normalizedImages = images.map((img, idx) => ({
    imageUrl: img.imageUrl,
    altText: img.altText || roomData.name,
    isCover: hasCover ? img.isCover : idx === 0,
    sortOrder: idx + 1,
  }));
  const detailImageUrls = images.map((img) =>
    img.detailImageUrl && img.detailImageUrl.trim() !== ""
      ? img.detailImageUrl.trim()
      : null
  );

  try {
    // Verifikasi hanya ID fasilitas KAMAR yang valid agar tidak terjadi foreign key error
    let validFacilityIds: number[] = [];
    if (uniqueFacilityIds.length > 0) {
      const existingFacilities = await prisma.facility.findMany({
        where: { id: { in: uniqueFacilityIds }, scope: "KAMAR" },
        select: { id: true },
      });
      validFacilityIds = existingFacilities.map((f) => f.id);
    }

    const txResult = await prisma.$transaction(async (tx) => {
      let savedRoomId = roomId;

      if (roomId) {
        const existingRoom = await tx.room.findUnique({
          where: { id: roomId },
          select: { id: true },
        });
        if (!existingRoom) {
          return { notFound: true as const };
        }

        await tx.roomImage.deleteMany({ where: { roomId } });
        await tx.roomFacility.deleteMany({ where: { roomId } });
        await tx.room.update({
          where: { id: roomId },
          data: {
            ...roomData,
            images: { create: normalizedImages },
            facilities: {
              create: validFacilityIds.map((facilityId) => ({ facilityId })),
            },
          },
        });
      } else {
        // Mode Tambah Baru
        const slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
        const created = await tx.room.create({
          data: {
            ...roomData,
            slug,
            images: { create: normalizedImages },
            facilities: {
              create: validFacilityIds.map((facilityId) => ({ facilityId })),
            },
          },
          select: { id: true },
        });
        savedRoomId = created.id;
      }

      if (savedRoomId) {
        const savedImages = await tx.roomImage.findMany({
          where: { roomId: savedRoomId },
          orderBy: { sortOrder: "asc" },
          select: { id: true },
        });
        for (let i = 0; i < savedImages.length; i++) {
          const detailUrl = detailImageUrls[i] ?? null;
          await tx.$executeRaw`
            UPDATE room_images
            SET detail_image_url = ${detailUrl}
            WHERE id = ${savedImages[i].id}
          `;
        }
      }

      return { notFound: false as const };
    });

    if (txResult.notFound) {
      return { error: "Tipe kamar tidak ditemukan." };
    }

    updateTag(CMS_TAGS.rooms);
    updateTag(CMS_TAGS.publicHome);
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

  if (!Number.isInteger(roomId) || roomId <= 0) {
    return { error: "ID kamar tidak valid." };
  }

  try {
    await prisma.room.delete({ where: { id: roomId } });
    updateTag(CMS_TAGS.rooms);
    updateTag(CMS_TAGS.publicHome);
    revalidatePath("/");
    revalidatePath("/admin/kamar");
    return { success: true };
  } catch (error) {
    console.error("deleteRoom error:", error);
    return { error: "Gagal menghapus tipe kamar." };
  }
}

export async function createFacility(
  name: string,
  iconKey: string,
  scope: "KAMAR" | "BERSAMA"
) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (typeof name !== "string") {
    return { error: "Nama fasilitas tidak valid." };
  }
  const cleanName = name.trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    return { error: "Nama fasilitas harus 2–100 karakter." };
  }
  if (scope !== "KAMAR" && scope !== "BERSAMA") {
    return { error: "Kategori fasilitas tidak valid." };
  }

  const safeIconKey = /^[A-Za-z0-9_-]{1,50}$/.test(iconKey) ? iconKey : "Check";

  try {
    await prisma.facility.create({
      data: { name: cleanName, iconKey: safeIconKey, scope },
    });

    updateTag(CMS_TAGS.rooms);
    updateTag(CMS_TAGS.publicHome);
    revalidatePath("/");
    revalidatePath("/admin/kamar");
    return { success: true };
  } catch (error) {
    console.error("createFacility error:", error);
    return { error: "Gagal menambahkan fasilitas." };
  }
}

export async function deleteFacility(facilityId: number) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(facilityId) || facilityId <= 0) {
    return { error: "ID fasilitas tidak valid." };
  }

  try {
    await prisma.facility.delete({ where: { id: facilityId } });
    updateTag(CMS_TAGS.rooms);
    updateTag(CMS_TAGS.publicHome);
    revalidatePath("/");
    revalidatePath("/admin/kamar");
    return { success: true };
  } catch (error) {
    console.error("deleteFacility error:", error);
    return { error: "Gagal menghapus fasilitas." };
  }
}
