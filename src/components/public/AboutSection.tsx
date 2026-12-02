import {
  ShieldCheck,
  MapPin,
  Home,
  CalendarClock,
  Wifi,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  ShieldCheck,
  MapPin,
  Home,
  CalendarClock,
  Wifi,
  Sparkles,
};

export interface HighlightItem {
  icon: string;
  title: string;
  description: string;
}

export default function AboutSection({
  title,
  description,
  imageUrl,
  highlights,
}: {
  title: string;
  description: string;
  imageUrl: string | null;
  highlights: HighlightItem[];
}) {
  return (
    <section id="tentang" className="py-16 md:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 space-y-12">
        {/* Deskripsi Singkat + Foto Opsional */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C97A4B]">
              Tentang Kami
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#22302B]">
              {title}
            </h2>
            <p className="text-stone-600 leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>

          {imageUrl && (
            <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-sm">
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-64 sm:h-80 object-cover"
              />
            </div>
          )}
        </div>

        {/* Grid 3-4 Poin Keunggulan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || CheckCircle2;
            return (
              <div
                key={idx}
                className="rounded-xl bg-[#FDF6EC] border border-stone-200/80 p-5 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-lg bg-[#5E7A5D]/15 text-[#5E7A5D] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#22302B]">{item.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}