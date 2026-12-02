import { MessageCircle } from "lucide-react";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText: string;
  waUrl: string;
}

export default function HeroSection({
  title,
  subtitle,
  imageUrl,
  ctaText,
  waUrl,
}: HeroSectionProps) {
  return (
    <section id="beranda" className="bg-[#FDF6EC] py-12 md:py-20">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        {/* Teks Promosi & Tombol Utama */}
        <div className="space-y-5">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#22302B] leading-tight">
            {title}
          </h1>
          <p className="text-stone-600 text-base sm:text-lg leading-relaxed">
            {subtitle}
          </p>
          <div className="pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#5E7A5D] px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-[#4c654b] shadow-sm transition"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{ctaText}</span>
            </a>
          </div>
        </div>

        {/* Foto Utama Bangunan / Kamar */}
        <div className="rounded-2xl overflow-hidden shadow-lg border border-stone-200 bg-white">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-72 sm:h-96 object-cover"
          />
        </div>
      </div>
    </section>
  );
}