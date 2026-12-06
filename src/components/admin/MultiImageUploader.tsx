"use client";

import { useState } from "react";
import { Crop } from "lucide-react";
import ImageCropModal from "@/components/admin/ImageCropModal";

export interface RoomImageItem {
  imageUrl: string;
  altText: string;
  isCover: boolean;
}

interface MultiImageUploaderProps {
  images: RoomImageItem[];
  onChange: (next: RoomImageItem[]) => void;
}

const CLIENT_COMPRESS_THRESHOLD = 3.5 * 1024 * 1024;

async function compressOversizedImageIfNeeded(file: File): Promise<File> {
  if (file.size <= CLIENT_COMPRESS_THRESHOLD) {
    return file;
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Gagal membaca foto."));
    reader.onerror = () => reject(new Error("Gagal membaca foto."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Gagal memproses foto."));
    el.src = dataUrl;
  });

  const maxDim = 1920;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
  const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((res) => resolve(res), "image/jpeg", 0.86)
  );
  if (!blob) return file;

  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export default function MultiImageUploader({
  images,
  onChange,
}: MultiImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [cropState, setCropState] = useState<{
    src: string;
    replaceIndex: number | null;
  } | null>(null);

  async function uploadSingleFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/media/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        res.status === 413
          ? "Ukuran foto terlalu besar untuk server (maks. 4 MB)."
          : (data as { error?: string }).error ||
              "Gunakan gambar JPG, PNG, atau WEBP."
      );
    }

    return (data as { url: string }).url;
  }

  async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setError("");

    if (files.length === 1) {
      const file = files[0];
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError(`File "${file.name}" ditolak. Gunakan JPG, PNG, atau WEBP.`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`File "${file.name}" terlalu besar. Maksimal 5 MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCropState({ src: reader.result, replaceIndex: null });
        } else {
          setError("Gagal membaca pratinjau file gambar.");
        }
      };
      reader.onerror = () => {
        setError("Gagal membaca file gambar dari perangkat.");
      };
      reader.readAsDataURL(file);
      return;
    }

    setUploading(true);
    const added: RoomImageItem[] = [];

    try {
      for (const file of files) {
        try {
          const prepared = await compressOversizedImageIfNeeded(file);
          const url = await uploadSingleFile(prepared);
          added.push({
            imageUrl: url,
            altText: "",
            isCover: images.length === 0 && added.length === 0,
          });
        } catch (err) {
          setError(
            `File "${file.name}" ditolak. ${
              err instanceof Error
                ? err.message
                : "Gunakan gambar JPG, PNG, atau WEBP."
            }`
          );
        }
      }

      if (added.length > 0) {
        onChange([...images, ...added]);
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleCropConfirm(croppedFile: File) {
    if (!cropState) return;
    setError("");
    setUploading(true);

    try {
      const url = await uploadSingleFile(croppedFile);

      if (cropState.replaceIndex === null) {
        onChange([
          ...images,
          {
            imageUrl: url,
            altText: "",
            isCover: images.length === 0,
          },
        ]);
      } else {
        const idx = cropState.replaceIndex;
        onChange(
          images.map((img, i) => (i === idx ? { ...img, imageUrl: url } : img))
        );
      }

      setCropState(null);
    } finally {
      setUploading(false);
    }
  }

  function setCover(index: number) {
    onChange(images.map((img, i) => ({ ...img, isCover: i === index })));
  }

  function removeImage(index: number) {
    const next = images.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((img) => img.isCover)) {
      next[0] = { ...next[0], isCover: true };
    }
    onChange(next);
  }

  const coverIndex = images.findIndex((img) => img.isCover);
  const effectiveCoverIndex = coverIndex >= 0 ? coverIndex : 0;
  const coverImage = images[effectiveCoverIndex];

  return (
    <div className="space-y-4">
      {coverImage && (
        <div className="rounded-[16px] bg-[#EDEDEB] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-flux font-semibold text-[14px] text-[#1A1A1A]">
              Pratinjau Foto Sampul (Sesuai Border Landing Page)
            </p>
            <button
              type="button"
              disabled={uploading}
              onClick={() =>
                setCropState({
                  src: coverImage.imageUrl,
                  replaceIndex: effectiveCoverIndex,
                })
              }
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[10px] border border-[#F26A1B]/40 bg-[#FEF0E7] hover:bg-[#FDE2D1] font-flux font-semibold text-[13px] text-[#C2410C] transition cursor-pointer disabled:opacity-50"
            >
              <Crop className="size-3.5" />
              <span>Sesuaikan Posisi Sampul</span>
            </button>
          </div>

          <div className="w-full max-w-[420px] aspect-[2/1] rounded-t-[24px] rounded-b-[12px] overflow-hidden bg-[#DEDEDA] shadow-xs">
            <img
              src={coverImage.imageUrl}
              alt={coverImage.altText || "Pratinjau sampul kamar"}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-[14px]">
        {images.map((img, idx) => (
          <div
            key={`${img.imageUrl}-${idx}`}
            onClick={() => setCover(idx)}
            title="Klik untuk jadikan sampul"
            className={`relative h-[104px] rounded-[12px] bg-[#D9D9D6] overflow-hidden cursor-pointer group ${
              img.isCover ? "ring-2 ring-[#F26A1B]" : ""
            }`}
          >
            <img
              src={img.imageUrl}
              alt={img.altText || `Foto kamar ${idx + 1}`}
              className="w-full h-full object-cover"
            />

            {img.isCover ? (
              <span className="absolute left-[10px] top-[10px] h-[24px] px-2.5 rounded-[12px] bg-[#F26A1B] text-white font-flux font-bold text-[13px] flex items-center justify-center">
                Sampul
              </span>
            ) : (
              <span className="absolute left-[10px] top-[10px] h-[24px] px-2 rounded-[12px] bg-black/55 text-white font-flux text-[12px] opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                Jadikan Sampul
              </span>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCropState({ src: img.imageUrl, replaceIndex: idx });
              }}
              aria-label="Sesuaikan posisi foto"
              className="absolute left-[10px] bottom-[8px] h-[22px] px-2 rounded-[8px] bg-black/65 hover:bg-[#F26A1B] text-white font-flux text-[11px] inline-flex items-center gap-1 transition cursor-pointer"
            >
              <Crop className="size-3" />
              <span>Sesuaikan</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeImage(idx);
              }}
              aria-label="Hapus foto"
              className="absolute right-[10px] top-[10px] size-[22px] rounded-full bg-[#555555] hover:bg-[#D92D20] text-white flex items-center justify-center text-[16px] leading-none transition cursor-pointer"
            >
              ×
            </button>
          </div>
        ))}

        {/* Kotak Upload Putus-Putus */}
        <label className="h-[104px] rounded-[12px] bg-[#FAFAF8] border border-dashed border-[#B6B6B0] hover:border-[#F26A1B] hover:bg-[#FEF0E7]/30 flex items-center justify-center font-flux font-semibold text-[16px] text-[#555555] transition cursor-pointer">
          <span>{uploading ? "Mengunggah..." : "+ Upload"}</span>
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

      {error && (
        <p className="font-flux text-[14px] leading-[20px] text-[#B42318]">
          {error}
        </p>
      )}

      <ImageCropModal
        open={Boolean(cropState)}
        imageSrc={cropState?.src ?? null}
        preset="room-card"
        onCancel={() => setCropState(null)}
        onConfirm={handleCropConfirm}
      />
    </div>
  );
}
