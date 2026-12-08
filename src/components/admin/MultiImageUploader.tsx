"use client";

import { useState } from "react";
import { Crop } from "lucide-react";
import ImageCropModal from "@/components/admin/ImageCropModal";

export interface RoomImageItem {
  imageUrl: string;
  detailImageUrl?: string | null;
  altText: string;
  isCover: boolean;
}

interface MultiImageUploaderProps {
  images: RoomImageItem[];
  onChange: (next: RoomImageItem[]) => void;
}

const CLIENT_COMPRESS_THRESHOLD = 3.2 * 1024 * 1024;
const MAX_RAW_SELECT_BYTES = 10 * 1024 * 1024;
const MAX_FINAL_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_IMAGES = 20;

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
  const scale = Math.min(
    1,
    maxDim / Math.max(img.naturalWidth, img.naturalHeight)
  );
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

  const coverIndex = images.findIndex((img) => img.isCover);
  const effectiveCoverIndex = coverIndex >= 0 ? coverIndex : 0;

  const [selectedDetailIndex, setSelectedDetailIndex] = useState<number>(
    () => effectiveCoverIndex
  );

  const safeDetailIndex =
    images.length === 0
      ? 0
      : Math.min(selectedDetailIndex, images.length - 1);

  const [cropState, setCropState] = useState<{
    src: string;
    replaceIndex: number | null;
    target: "cover" | "detail";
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
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";
    if (selectedFiles.length === 0) return;

    setError("");

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setError("Maksimal 20 foto per kamar.");
      return;
    }

    let files = selectedFiles;
    if (selectedFiles.length > remaining) {
      files = selectedFiles.slice(0, remaining);
      setError(
        `Hanya ${remaining} foto pertama yang diunggah (maks. 20 foto per kamar).`
      );
    }

    if (files.length === 1) {
      const file = files[0];
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError(`File "${file.name}" ditolak. Gunakan JPG, PNG, atau WEBP.`);
        return;
      }
      if (file.size > MAX_RAW_SELECT_BYTES) {
        setError(
          `File "${file.name}" terlalu besar. Maksimal 10 MB sebelum penyesuaian.`
        );
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCropState({
            src: reader.result,
            replaceIndex: null,
            target: images.length === 0 ? "cover" : "detail",
          });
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
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setError(`File "${file.name}" ditolak. Gunakan JPG, PNG, atau WEBP.`);
          continue;
        }
        if (file.size > MAX_RAW_SELECT_BYTES) {
          setError(
            `File "${file.name}" terlalu besar (maks. 10 MB sebelum kompresi).`
          );
          continue;
        }
        try {
          const prepared = await compressOversizedImageIfNeeded(file);
          if (prepared.size > MAX_FINAL_UPLOAD_BYTES) {
            setError(`File "${file.name}" melebihi batas maksimal 4 MB.`);
            continue;
          }
          const url = await uploadSingleFile(prepared);
          added.push({
            imageUrl: url,
            detailImageUrl: null,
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
        const isFirst = images.length === 0;
        const nextList: RoomImageItem[] = [
          ...images,
          {
            imageUrl: url,
            detailImageUrl: isFirst ? null : url,
            altText: "",
            isCover: isFirst,
          },
        ];
        onChange(nextList);
        setSelectedDetailIndex(nextList.length - 1);
      } else {
        const idx = cropState.replaceIndex;
        onChange(
          images.map((img, i) => {
            if (i !== idx) return img;
            if (cropState.target === "cover") {
              // Penyesuaian sampul 2:1 mempertahankan foto asli di detailImageUrl bila belum pernah di-crop terpisah
              return {
                ...img,
                imageUrl: url,
                detailImageUrl:
                  img.detailImageUrl && img.detailImageUrl.trim() !== ""
                    ? img.detailImageUrl
                    : img.imageUrl,
              };
            }
            // Penyesuaian Lihat Detail (~1:1): simpan ke detailImageUrl agar sampul 2:1 tidak ikut terpotong
            if (img.isCover) {
              return { ...img, detailImageUrl: url };
            }
            return { ...img, imageUrl: url, detailImageUrl: url };
          })
        );
      }

      setCropState(null);
    } finally {
      setUploading(false);
    }
  }

  function setCover(index: number) {
    onChange(images.map((img, i) => ({ ...img, isCover: i === index })));
    setSelectedDetailIndex(index);
  }

  function removeImage(index: number) {
    const next = images.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((img) => img.isCover)) {
      next[0] = { ...next[0], isCover: true };
    }
    onChange(next);
    if (safeDetailIndex >= next.length) {
      setSelectedDetailIndex(Math.max(0, next.length - 1));
    }
  }

  const coverImage = images[effectiveCoverIndex];
  const detailPreviewImage = images[safeDetailIndex] || coverImage;

  return (
    <div className="space-y-4">
      {coverImage && detailPreviewImage && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Kiri: Pratinjau Foto Sampul (Kartu Landing · 2:1) */}
          <div className="rounded-[16px] bg-[#EDEDEB] p-4 space-y-3 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-flux font-semibold text-[14px] text-[#1A1A1A]">
                  Pratinjau Foto Sampul (Kartu · 2:1)
                </p>
                <p className="font-flux text-[12px] text-[#6B6A66]">
                  Tampil di kartu Tipe Kamar halaman utama
                </p>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() =>
                  setCropState({
                    src: coverImage.imageUrl,
                    replaceIndex: effectiveCoverIndex,
                    target: "cover",
                  })
                }
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[10px] border border-[#F26A1B]/40 bg-[#FEF0E7] hover:bg-[#FDE2D1] font-flux font-semibold text-[13px] text-[#C2410C] transition cursor-pointer disabled:opacity-50"
              >
                <Crop className="size-3.5" />
                <span>Sesuaikan Posisi Sampul</span>
              </button>
            </div>

            <div className="w-full max-w-[400px] aspect-[2/1] rounded-t-[20px] rounded-b-[10px] border-[3px] border-[#E07A1F] overflow-hidden bg-[#DEDEDA] shadow-xs mx-auto lg:mx-0">
              <img
                src={coverImage.imageUrl}
                alt={coverImage.altText || "Pratinjau sampul kamar"}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Kanan: Pratinjau Lihat Detail (Pop-up · ~1:1) */}
          <div className="rounded-[16px] bg-[#F5F5F3] border border-[#E6E6E2] p-4 space-y-3 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-flux font-semibold text-[14px] text-[#1A1A1A]">
                    Pratinjau Lihat Detail (Pop-up · ~1:1)
                  </p>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#E2E2E0] font-flux font-semibold text-[11px] text-[#555555]">
                    Foto #{safeDetailIndex + 1}
                    {detailPreviewImage.isCover ? " · Sampul" : ""}
                  </span>
                </div>
                <p className="font-flux text-[12px] text-[#6B6A66]">
                  Tampil di pop-up saat pengunjung klik Lihat Detail
                </p>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() =>
                  setCropState({
                    src:
                      detailPreviewImage.detailImageUrl ||
                      detailPreviewImage.imageUrl,
                    replaceIndex: safeDetailIndex,
                    target: "detail",
                  })
                }
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[10px] border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-flux font-semibold text-[13px] text-[#1A1A1A] transition cursor-pointer disabled:opacity-50"
              >
                <Crop className="size-3.5 text-[#E07A1F]" />
                <span>Sesuaikan Posisi Detail</span>
              </button>
            </div>

            <div className="w-[210px] sm:w-[240px] aspect-[472/460] rounded-[18px] overflow-hidden bg-[#DEDEDA] shadow-xs mx-auto">
              <img
                src={
                  detailPreviewImage.detailImageUrl ||
                  detailPreviewImage.imageUrl
                }
                alt={detailPreviewImage.altText || "Pratinjau detail kamar"}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-[14px]">
        {images.map((img, idx) => {
          const isDetailSelected = idx === safeDetailIndex;
          return (
            <div
              key={`${img.imageUrl}-${idx}`}
              onClick={() => setSelectedDetailIndex(idx)}
              title="Klik untuk pratinjau di Lihat Detail"
              className={`relative h-[108px] rounded-[12px] bg-[#D9D9D6] overflow-hidden cursor-pointer group ${
                img.isCover
                  ? "ring-2 ring-[#F26A1B]"
                  : isDetailSelected
                  ? "ring-2 ring-[#1A1A1A]"
                  : ""
              }`}
            >
              <img
                src={img.imageUrl}
                alt={img.altText || `Foto kamar ${idx + 1}`}
                className="w-full h-full object-cover"
              />

              {img.isCover ? (
                <span className="absolute left-[10px] top-[10px] h-[24px] px-2.5 rounded-[12px] bg-[#F26A1B] text-white font-flux font-bold text-[12px] flex items-center justify-center">
                  Sampul
                </span>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCover(idx);
                  }}
                  className="absolute left-[10px] top-[10px] h-[24px] px-2 rounded-[12px] bg-black/70 hover:bg-[#F26A1B] text-white font-flux text-[11px] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 flex items-center justify-center transition cursor-pointer"
                >
                  Jadikan Sampul
                </button>
              )}

              {img.isCover ? (
                <div className="absolute left-[8px] bottom-[8px] flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCropState({
                        src: img.imageUrl,
                        replaceIndex: idx,
                        target: "cover",
                      });
                    }}
                    className="h-[22px] px-2 rounded-[7px] bg-black/70 hover:bg-[#F26A1B] text-white font-flux text-[11px] inline-flex items-center gap-1 transition cursor-pointer"
                  >
                    <Crop className="size-2.5" />
                    <span>Sampul</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDetailIndex(idx);
                      setCropState({
                        src: img.detailImageUrl || img.imageUrl,
                        replaceIndex: idx,
                        target: "detail",
                      });
                    }}
                    className="h-[22px] px-2 rounded-[7px] bg-black/70 hover:bg-[#1A1A1A] text-white font-flux text-[11px] inline-flex items-center gap-1 transition cursor-pointer"
                  >
                    <Crop className="size-2.5" />
                    <span>Detail</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDetailIndex(idx);
                    setCropState({
                      src: img.detailImageUrl || img.imageUrl,
                      replaceIndex: idx,
                      target: "detail",
                    });
                  }}
                  aria-label="Sesuaikan posisi detail"
                  className="absolute left-[8px] bottom-[8px] h-[22px] px-2 rounded-[7px] bg-black/70 hover:bg-[#F26A1B] text-white font-flux text-[11px] inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <Crop className="size-2.5" />
                  <span>Sesuaikan Detail</span>
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(idx);
                }}
                aria-label="Hapus foto"
                className="absolute right-[8px] top-[8px] size-[22px] rounded-full bg-[#555555] hover:bg-[#D92D20] text-white flex items-center justify-center text-[16px] leading-none transition cursor-pointer"
              >
                ×
              </button>
            </div>
          );
        })}

        {/* Kotak Upload Putus-Putus */}
        <label
          className={`h-[108px] rounded-[12px] bg-[#FAFAF8] border border-dashed border-[#B6B6B0] flex items-center justify-center font-flux font-semibold text-[16px] text-[#555555] transition ${
            images.length >= MAX_IMAGES
              ? "opacity-50 cursor-not-allowed"
              : "hover:border-[#F26A1B] hover:bg-[#FEF0E7]/30 cursor-pointer"
          }`}
        >
          <span>
            {images.length >= MAX_IMAGES
              ? "Maks. 20 foto"
              : uploading
              ? "Mengunggah..."
              : "+ Upload"}
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFilesChange}
            disabled={uploading || images.length >= MAX_IMAGES}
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
        preset={cropState?.target === "cover" ? "room-card" : "room-detail"}
        onCancel={() => setCropState(null)}
        onConfirm={handleCropConfirm}
      />
    </div>
  );
}
