import { getCachedSiteSettings } from "@/lib/cms-cache";
import KontakForm from "./KontakForm";

export default async function AdminKontakPage() {
  const settings = await getCachedSiteSettings();

  if (!settings) {
    return (
      <p className="font-flux text-[#B42318]">
        Data pengaturan kontak belum di-seed.
      </p>
    );
  }

  return (
    <KontakForm
      key={String(settings.updatedAt)}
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
  );
}
