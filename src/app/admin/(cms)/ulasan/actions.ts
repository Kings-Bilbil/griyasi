"use server";

import { revalidatePath, updateTag } from "next/cache";
import { CMS_TAGS } from "@/lib/cms-cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validations/cms";

export async function saveTestimonial(id: number | null, input: unknown) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (id !== null && (!Number.isInteger(id) || id <= 0)) {
    return { error: "ID ulasan tidak valid." };
  }

  const parsed = testimonialSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Data ulasan tidak valid.",
    };
  }

  const { authorName, authorRole, source, rating, content, isPublished } =
    parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      let targetId = id;
      if (id) {
        await tx.testimonial.update({
          where: { id },
          data: { authorName, authorRole, rating, content, isPublished },
        });
      } else {
        const created = await tx.testimonial.create({
          data: { authorName, authorRole, rating, content, isPublished },
        });
        targetId = created.id;
      }

      if (targetId) {
        await tx.$executeRaw`
          UPDATE testimonials
          SET source = ${source}
          WHERE id = ${targetId}
        `;
      }
    });

    updateTag(CMS_TAGS.testimonials);
    updateTag(CMS_TAGS.publicHome);
    revalidatePath("/");
    revalidatePath("/admin/ulasan");
    return { success: true };
  } catch (error) {
    console.error("saveTestimonial error:", error);
    return { error: "Gagal menyimpan ulasan." };
  }
}

export async function toggleTestimonialPublish(id: number, current: boolean) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(id) || id <= 0 || typeof current !== "boolean") {
    return { error: "Parameter ulasan tidak valid." };
  }

  try {
    await prisma.testimonial.update({
      where: { id },
      data: { isPublished: !current },
    });

    updateTag(CMS_TAGS.testimonials);
    updateTag(CMS_TAGS.publicHome);
    revalidatePath("/");
    revalidatePath("/admin/ulasan");
    return { success: true };
  } catch (error) {
    console.error("toggleTestimonialPublish error:", error);
    return { error: "Gagal mengubah status ulasan." };
  }
}

export async function deleteTestimonial(id: number) {
  const session = await getAdminSession();
  if (!session) return { error: "Sesi habis, silakan login kembali." };

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "ID ulasan tidak valid." };
  }

  try {
    await prisma.testimonial.delete({ where: { id } });
    updateTag(CMS_TAGS.testimonials);
    updateTag(CMS_TAGS.publicHome);
    revalidatePath("/");
    revalidatePath("/admin/ulasan");
    return { success: true };
  } catch (error) {
    console.error("deleteTestimonial error:", error);
    return { error: "Gagal menghapus ulasan." };
  }
}
