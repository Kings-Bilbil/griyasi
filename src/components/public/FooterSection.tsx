import ScrollReveal from "./ScrollReveal";

interface FooterSectionProps {
  brandName: string;
  footerDescription?: string;
  addressText: string;
  addressLandmark: string;
  googleMapsUrl: string;
  whatsappNumber: string;
  waUrl: string;
  surveyHours: string;
  instagramUrl: string | null;
  copyrightText: string;
}

interface LandmarkRow {
  name: string;
  distance: string;
}

function parseLandmarks(raw: string): LandmarkRow[] {
  const lines = raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return [];
  }

  return lines.map((line) => {
    if (line.includes("|")) {
      const [name, ...rest] = line.split("|");
      return {
        name: name.trim() || line,
        distance: rest.join("|").trim(),
      };
    }
    return { name: line, distance: "" };
  });
}

function getSafeHttpsUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" && parsed.hostname.includes(".")) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatInstagramLabel(url: string): string {
  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split("/").filter(Boolean)[0];
    if (segment) {
      return `Instagram @${segment.replace(/^@/, "")}`;
    }
  } catch {
    // fallback below
  }
  return "Instagram";
}

function formatDisplayPhone(num: string): string {
  const digits = num.replace(/\D/g, "");
  if (digits.startsWith("62") && digits.length >= 11) {
    const rest = digits.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${digits}`;
}

export default function FooterSection({
  brandName,
  footerDescription,
  addressText,
  addressLandmark,
  googleMapsUrl,
  whatsappNumber,
  waUrl,
  surveyHours,
  instagramUrl,
  copyrightText,
}: FooterSectionProps) {
  const safeGoogleMapsUrl = getSafeHttpsUrl(googleMapsUrl);
  const safeInstagramUrl = getSafeHttpsUrl(instagramUrl);
  const landmarks = parseLandmarks(addressLandmark);
  const mapQuery = encodeURIComponent(addressText);
  const embedMapSrc = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <footer className="bg-white pt-14 md:pt-[64px] pb-8 px-6 md:px-[32px] border-t border-[#EDEDEB] relative">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,624px)_minmax(0,528px)] gap-12 items-start">
        {/* Kolom Kiri: Logo Kost, Deskripsi, Alamat & Landmark Terdekat */}
        <ScrollReveal>
          <div className="space-y-6">
            <div>
              <img
                src="/figma/logo-griya-si.png"
                alt={brandName}
                className="h-[72px] sm:h-[83px] w-auto object-contain"
              />
            </div>

            {footerDescription && footerDescription.trim() !== "" && (
              <p className="font-jakarta font-normal text-[15px] leading-[24px] text-[#3A3A3A]">
                {footerDescription}
              </p>
            )}

            <p className="font-jakarta font-normal text-[15px] leading-[24px] text-[#555555]">
              {addressText}
            </p>

            {landmarks.length > 0 && (
              <div className="divide-y divide-[#E2E2E0] border-b border-[#E2E2E0]">
                {landmarks.map((item, idx) => (
                  <div
                    key={idx}
                    className="py-3 flex items-center justify-between gap-4 font-jakarta text-[15px] leading-[24px]"
                  >
                    <span className="text-[#1A1A1A]">{item.name}</span>
                    {item.distance && (
                      <span className="text-[#555555] shrink-0 text-right">
                        {item.distance}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Kolom Kanan: Peta Google Maps, Kontak & Copyright */}
        <ScrollReveal delay={110}>
          <div className="flex flex-col">
            <div className="relative h-[225px] w-full rounded-[24px] overflow-hidden bg-[#DADAD6]">
              <iframe
                title="Peta Lokasi Griya SI Kost"
                src={embedMapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
              {safeGoogleMapsUrl && (
                <a
                  href={safeGoogleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute left-4 bottom-4 bg-white hover:bg-[#F5F5F3] rounded-[12px] px-4 py-3 font-jakarta font-semibold text-[14px] leading-[20px] text-[#1A1A1A] shadow-md transition"
                >
                  Buka di Google Maps ↗
                </a>
              )}
            </div>

            <div className="pt-[28px] space-y-4">
              <h4 className="font-jakarta font-bold text-[22px] leading-[28px] text-[#1A1A1A]">
                Kontak
              </h4>
              <div className="space-y-2 font-jakarta text-[15px] leading-[24px] text-[#555555]">
                <p>
                  WhatsApp:{" "}
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F26A1B] transition"
                  >
                    {formatDisplayPhone(whatsappNumber)}
                  </a>
                </p>
                <p>Survei kamar: {surveyHours}</p>
                {safeInstagramUrl && (
                  <p>
                    <a
                      href={safeInstagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#F26A1B] transition"
                    >
                      {formatInstagramLabel(safeInstagramUrl)}
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="pt-[40px]">
              <p className="font-jakarta text-[14px] leading-[22px] text-[#555555]">
                {copyrightText}
              </p>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Floating WhatsApp Button (sesuai Figma 1:1907) */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp Griya SI"
        className="fixed bottom-6 right-6 z-40 size-[56px] rounded-full bg-[#25D366] hover:bg-[#20bd5a] shadow-lg flex items-center justify-center transition hover:scale-105"
      >
        <div className="relative size-[30px]">
          <img
            src="/figma/wa-chat-bubble.svg"
            alt=""
            className="absolute inset-[3.33%] w-[93.34%] h-[93.34%]"
          />
          <img
            src="/figma/wa-handset.svg"
            alt=""
            className="absolute inset-[26%_30.35%_32.94%_26.33%] w-[43.32%] h-[41.06%]"
          />
        </div>
      </a>
    </footer>
  );
}
