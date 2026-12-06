"use client";

import { useState } from "react";
import { Crop } from "lucide-react";
import ImageCropModal, {
  type CropPreset,
} from "@/components/admin/ImageCropModal";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (newUrl: string) => void;
  compact?: boolean;
  borderPreset?: CropPreset;
}

function BorderMatchedPreview({
  value,
  label,
  borderPreset,
  tallFallback = false,
}: {
  value: string;
  label: string;
  borderPreset?: CropPreset;
  tallFallback?: boolean;
}) {
  const emptyView = (
    <div className="w-full h-full flex items-center justify-center font-flux text-[14px] text-[#555555] bg-[#D9D9D5]">
      Belum ada foto
    </div>
  );

  if (borderPreset === "hero-arch") {
    return (
      <div className="w-full rounded-[14px] bg-[#2F2F2E] p-4 flex items-center justify-center relative">
        <div className="relative w-[152px] sm:w-[172px] aspect-[4/5] rounded-tl-[999px] rounded-tr-[999px] rounded-bl-[16px] rounded-br-[16px] overflow-hidden bg-[#3c3c3a] shadow-lg">
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            emptyView
          )}
          <div className="pointer-events-none absolute right-2 top-4 bg-[#F26A1B] h-[22px] px-2.5 rounded-full flex items-center justify-center shadow">
            <span className="font-afacad font-semibold text-[10px] text-[#2F2F2E]">
              Akses 24 jam
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (borderPreset === "hero-kitchen") {
    return (
      <div className="w-full rounded-[14px] bg-[#2F2F2E] p-4 flex items-center justify-center min-h-[222px]">
        <div className="w-[176px] bg-white rounded-[16px] p-[9px] pb-[10px] shadow-lg">
          <div className="w-full aspect-[160/114] rounded-[10px] overflow-hidden bg-stone-200">
            {value ? (
              <img
                src={value}
                alt={label}
                className="w-full h-full object-cover"
              />
            ) : (
              emptyView
            )}
          </div>
          <p className="font-afacad font-semibold text-[15px] leading-[1.25] text-[#2F2F2E] mt-1.5">
            Dapur bersama
          </p>
        </div>
      </div>
    );
  }

  if (borderPreset === "about-card") {
    return (
      <div className="w-full rounded-[14px] bg-[#F6F2E8] border border-[#E6E0D0] p-3">
        <div className="w-full aspect-[12/5] rounded-[24px] overflow-hidden bg-stone-200 shadow-xs">
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            emptyView
          )}
        </div>
      </div>
    );
  }

  if (borderPreset === "room-card") {
    return (
      <div className="w-full rounded-[14px] bg-[#EDEDEB] p-3">
        <div className="w-full aspect-[2/1] rounded-t-[24px] rounded-b-[8px] overflow-hidden bg-[#DEDEDA]">
          {value ? (
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
          ) : (
            emptyView
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        tallFallback
          ? "w-full h-[165px] rounded-[12px] bg-[#D9D9D5] overflow-hidden"
          : "w-full sm:w-[240px] h-[160px] sm:h-[140px] rounded-[14px] bg-[#D9D9D5] overflow-hidden shrink-0"
      }
    >
      {value ? (
        <img src={value} alt={label} className="w-full h-full object-cover" />
      ) : (
        emptyView
      )}
    </div>
  );
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  compact = false,
  borderPreset,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  async function uploadFileToServer(file: File) {
    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          res.status === 413
            ? "Ukuran foto terlalu besar untuk server (maks. 4 MB)."
            : (data as { error?: string }).error || "Gagal mengunggah foto.";
        setError(msg);
        throw new Error(msg);
      }

      onChange((data as { url: string }).url);
    } catch (err) {
      if (err instanceof Error && err.message) {
        setError(err.message);
      } else {
        setError("Koneksi gagal saat mengunggah foto.");
      }
      throw err;
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }

    if (borderPreset) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCropSrc(reader.result);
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

    try {
      await uploadFileToServer(file);
    } catch {
      // Error state already set
    }
  }

  async function handleCropConfirm(croppedFile: File) {
    await uploadFileToServer(croppedFile);
    setCropSrc(null);
  }

  const actionButtons = (
    <div className="flex flex-wrap items-center gap-2">
      <label className="inline-flex items-center justify-center h-[40px] px-4 rounded-[10px] border border-[#E2E2E0] bg-white hover:bg-[#F5F5F3] font-flux font-semibold text-[14px] text-[#1A1A1A] transition cursor-pointer">
        <span>{uploading ? "Mengunggah..." : "Pilih Foto Baru"}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>

      {borderPreset && value && (
        <button
          type="button"
          disabled={uploading}
          onClick={() => {
            setError("");
            setCropSrc(value);
          }}
          className="inline-flex items-center justify-center gap-1.5 h-[40px] px-3.5 rounded-[10px] border border-[#F26A1B]/40 bg-[#FEF0E7] hover:bg-[#FDE2D1] font-flux font-semibold text-[14px] text-[#C2410C] transition cursor-pointer disabled:opacity-50"
        >
          <Crop className="size-3.5" />
          <span>Sesuaikan Posisi</span>
        </button>
      )}
    </div>
  );

  return (
    <>
      {compact ? (
        <div className="rounded-[16px] bg-[#FAFAF8] border border-[#E6E6E2] p-4 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="block font-flux font-semibold text-[15px] leading-[20px] text-[#1A1A1A]">
                {label}
              </label>
              {borderPreset && (
                <span className="font-flux text-[12px] text-[#6B6A66]">
                  Pratinjau border landing
                </span>
              )}
            </div>

            <BorderMatchedPreview
              value={value}
              label={label}
              borderPreset={borderPreset}
              tallFallback
            />
          </div>

          <div className="space-y-2 pt-0.5">
            {actionButtons}
            <p className="font-flux text-[13px] leading-[18px] text-[#6B6A66]">
              JPG, PNG, atau WEBP. Maks. 5 MB.
            </p>
            {error && (
              <p className="font-flux text-[14px] text-[#B42318]">{error}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <label className="block font-flux font-semibold text-[16px] leading-[22px] text-[#1A1A1A]">
            {label}
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-[22px]">
            <BorderMatchedPreview
              value={value}
              label={label}
              borderPreset={borderPreset}
            />

            <div className="space-y-2.5">
              {actionButtons}
              <p className="font-flux text-[14px] leading-[20px] text-[#6B6A66]">
                JPG, PNG, atau WEBP. Maks. 5 MB.
              </p>
            </div>
          </div>

          {error && (
            <p className="font-flux text-[14px] text-[#B42318]">{error}</p>
          )}
        </div>
      )}

      {borderPreset && (
        <ImageCropModal
          open={Boolean(cropSrc)}
          imageSrc={cropSrc}
          preset={borderPreset}
          onCancel={() => setCropSrc(null)}
          onConfirm={handleCropConfirm}
        />
      )}
    </>
  );
}
