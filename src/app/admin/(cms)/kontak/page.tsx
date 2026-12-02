import { prisma } from "@/lib/prisma";
import KontakForm from "./KontakForm";

export default async function AdminKontakPage() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });

  if (!settings) {
    return <p className="text-red-600">Data pengaturan kontak belum di-seed.</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#22302B]">Pengaturan Kontak & Footer</h1>
      <p className="text-sm text-stone-500 mt-1 mb-6">
        Atur nomor WhatsApp, template pesan otomatis, alamat lengkap, patokan, Google Maps, dan jam survei.
      </p>

      <KontakForm
        initialData={{
          whatsappNumber: settings.whatsappNumber,
          waGeneralMessage: settings.waGeneralMessage,
          waRoomTemplate: settings.waRoomTemplate,
          footerDescription: settings.footerDescription,
          addressText: settings.addressText,
          addressLandmark: settings.addressLandmark,
          googleMapsUrl: settings.googleMapsUrl,
          surveyHours: settings.surveyHours,
          instagramUrl: settings.instagramUrl || "",
          copyrightText: settings.copyrightText,
        }}
      />
    </div>
  );
}