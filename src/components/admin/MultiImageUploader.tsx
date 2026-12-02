"use client";

import { useState } from "react";
import { Upload, Star, Trash2, ArrowLeft, ArrowRight } from "lucide-react";

export interface RoomImageItem {
  imageUrl: string;
  altText: string;
  isCover: boolean;
}

interface MultiImageUploaderProps {
  images: RoomImageItem[];
  onChange: (next: RoomImageItem[]) => void;
}

export default function MultiImageUploader({
  images,
  onChange,
}: MultiImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // 1. Unggah 1 atau beberapa foto sekaligus
  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError("");
    setUploading(true);
    const added: RoomImageItem[] = [];

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/media/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Sebagian foto gagal diunggah.");
          continue;
        }

        added.push({
          imageUrl: data.url,
          altText: "",
          isCover: images.length === 0 && added.length === 0,
        });
      }

      if (added.length > 0) {
        onChange([...images, ...added]);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  // 2. Tandai 1 foto sebagai Cover (Foto Utama)
  function setCover(index: number) {
    onChange(images.map((img, i) => ({ ...img, isCover: i === index })));
  }

  // 3. Geser urutan foto (kiri = -1, kanan = +1)
  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  }

  // 4. Hapus foto (jika yang dihapus adalah cover, foto pertama otomatis jadi cover)
  function removeImage(index: number) {
    const next = images.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((img) => img.isCover)) {
      next[0] = { ...next[0], isCover: true };
    }
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-stone-700">
          Foto Kamar ({images.length} foto)
        </label>
        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? "Mengunggah..." : "Tambah Foto"}</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFilesChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      {images.length === 0 ? (
        <p className="text-xs text-stone-400 italic">
          Belum ada foto. Klik &quot;Tambah Foto&quot; untuk mengunggah minimal 1 foto.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((img, idx) => (
            <div
              key={`${img.imageUrl}-${idx}`}
              className={`rounded-lg border p-2 bg-stone-50 space-y-2 ${
                img.isCover ? "border-[#5E7A5D] ring-1 ring-[#5E7A5D]" : "border-stone-200"
              }`}
            >
              <img
                src={img.imageUrl}
                alt={img.altText || `Foto ${idx + 1}`}
                className="w-full h-24 object-cover rounded"
              />
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => setCover(idx)}
                  title="Jadikan Foto Utama"
                  className={`flex items-center gap-1 text-xs px-1.5 py-1 rounded cursor-pointer ${
                    img.isCover
                      ? "bg-[#5E7A5D] text-white"
                      : "bg-white text-stone-600 border border-stone-200"
                  }`}
                >
                  <Star className="w-3 h-3" />
                  <span>{img.isCover ? "Utama" : "Cover"}</span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveImage(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(idx, 1)}
                    disabled={idx === images.length - 1}
                    className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}