import { getCachedAdminTestimonials } from "@/lib/cms-cache";
import UlasanManager from "./UlasanManager";

export default async function AdminUlasanPage() {
  const testimonials = await getCachedAdminTestimonials();

  return <UlasanManager items={testimonials} />;
}
