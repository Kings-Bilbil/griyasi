import { prisma } from "@/lib/prisma";
import UlasanManager from "./UlasanManager";

export default async function AdminUlasanPage() {
  const testimonials = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#22302B]">Kelola Ulasan Penghuni</h1>
      <p className="text-sm text-stone-500 mt-1 mb-6">
        Tambah, ubah, sembunyikan, atau hapus testimoni dari penghuni kost.
      </p>

      <UlasanManager items={testimonials} />
    </div>
  );
}