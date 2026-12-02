import { Star, Quote } from "lucide-react";

export interface PublicTestimonial {
  id: number;
  authorName: string;
  authorRole: string;
  rating: number;
  content: string;
}

export default function TestimonialsSection({
  testimonials,
}: {
  testimonials: PublicTestimonial[];
}) {
  if (testimonials.length === 0) return null;

  return (
    <section id="ulasan" className="py-16 md:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#C97A4B]">
            Testimoni
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#22302B]">
            Kata Penghuni & Tamu Griya SI
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            Pengalaman nyata dari mahasiswa, pekerja, dan tamu homestay yang pernah tinggal bersama kami.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-[#FDF6EC] border border-stone-200/80 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#5E7A5D]/30" />
                </div>

                <p className="text-sm text-stone-700 leading-relaxed">
                  &ldquo;{item.content}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-stone-200/80">
                <p className="font-bold text-sm text-[#22302B]">
                  {item.authorName}
                </p>
                <p className="text-xs text-stone-500">{item.authorRole}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
