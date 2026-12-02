import { MapPin, Clock, MessageCircle, ExternalLink } from "lucide-react";

interface FooterSectionProps {
  brandName: string;
  footerDescription: string;
  addressText: string;
  addressLandmark: string;
  googleMapsUrl: string;
  whatsappNumber: string;
  waUrl: string;
  surveyHours: string;
  instagramUrl: string | null;
  copyrightText: string;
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
  return (
    <footer className="bg-[#22302B] text-stone-200 pt-14 pb-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/10">
          {/* Kolom 1: Nama Kost & Deskripsi Singkat */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/logo.jpeg"
                alt={brandName}
                className="w-10 h-10 rounded-full object-cover border border-white/20"
              />
              <h3 className="text-lg font-bold text-white">{brandName}</h3>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed">
              {footerDescription}
            </p>
          </div>

          {/* Kolom 2: Alamat Lengkap, Patokan Jalan & Google Maps */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#C97A4B]">
              Lokasi & Survei
            </h4>
            <div className="flex items-start gap-2.5 text-sm text-stone-300">
              <MapPin className="w-4 h-4 text-[#5E7A5D] mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p>{addressText}</p>
                <p className="text-xs text-stone-400">{addressLandmark}</p>
              </div>
            </div>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-300 hover:text-emerald-200 transition"
            >
              <span>Buka di Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Kolom 3: Nomor WA, Jam Layanan Survei & Instagram */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#C97A4B]">
              Kontak & Layanan
            </h4>
            <div className="space-y-2.5 text-sm">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-stone-200 hover:text-white transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+{whatsappNumber} (WhatsApp)</span>
              </a>
              <div className="flex items-center gap-2 text-stone-300">
                <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                <span>Jam Survei: {surveyHours}</span>
              </div>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-stone-300 hover:text-white transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4 text-stone-400 shrink-0"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram @griya.si</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 text-center text-xs text-stone-400">
          {copyrightText}
        </div>
      </div>
    </footer>
  );
}
