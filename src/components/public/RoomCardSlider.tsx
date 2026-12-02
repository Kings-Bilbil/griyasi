"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PublicRoomImage {
  id: number;
  imageUrl: string;
  altText: string | null;
  isCover: boolean;
}

export default function RoomCardSlider({
  images,
  roomName,
}: {
  images: PublicRoomImage[];
  roomName: string;
}) {
  // Urutkan agar foto cover selalu tampil pertama
  const sorted = [...images].sort((a, b) => Number(b.isCover) - Number(a.isCover));
  const [index, setIndex] = useState(0);

  if (sorted.length === 0) {
    return (
      <div className="w-full h-56 sm:h-64 bg-stone-200 flex items-center justify-center text-stone-500 text-sm">
        Belum ada foto
      </div>
    );
  }

  const current = sorted[index] || sorted[0];

  function prev() {
    setIndex((i) => (i === 0 ? sorted.length - 1 : i - 1));
  }

  function next() {
    setIndex((i) => (i === sorted.length - 1 ? 0 : i + 1));
  }

  return (
    <div className="relative w-full h-56 sm:h-64 bg-stone-100 overflow-hidden group">
      <img
        src={current.imageUrl}
        alt={current.altText || roomName}
        className="w-full h-full object-cover transition duration-300"
      />

      {sorted.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Foto sebelumnya"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Foto berikutnya"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Indikator titik */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/35 px-2.5 py-1 rounded-full">
            {sorted.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Lihat foto ${i + 1}`}
                className={`h-1.5 rounded-full transition cursor-pointer ${
                  i === index ? "w-4 bg-white" : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
