"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validations/cms";

export async function saveTestimonial(id: number | null, input: unknown) {
  const session = await getAdminSession();
  if (!session) return { error: "Unauthorized" };

  const parsed = testimonialSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Data ulasan tidak valid." };
  }

  if (id) {
    await prisma.testimonial.update({
      where: { id },
      data: parsed.data,
    });
  } else {
    await prisma.testimonial.create({
      data: parsed.data,
    });
  }

  revalidatePath("/");
  revalidatePath("/admin/ulasan");
  return { success: true };
}

export async function toggleTestimonialPublish(id: number, current: boolean) {
  const session = await getAdminSession();
  if (!session) return { error: "Unauthorized" };

  await prisma.testimonial.update({
    where: { id },
    data: { isPublished: !current },
  });

  revalidatePath("/");
  revalidatePath("/admin/ulasan");
  return { success: true };
}

export async function deleteTestimonial(id: number) {
  const session = await getAdminSession();
  if (!session) return { error: "Unauthorized" };

  await prisma.testimonial.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/ulasan");
  return { success: true };
}