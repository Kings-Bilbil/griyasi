"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

export type CropPreset = "hero-arch" | "hero-kitchen" | "about-card" | "room-card";

interface PresetConfig {
  label: string;
  hint: string;
  outW: number;
  outH: number;
  aspect: number;
  stageBg: string;
  frameClass: string;
  radiusClass: string;
}

export const CROP_PRESET_CONFIG: Record<CropPreset, PresetConfig> = {
  "hero-arch": {
    label: "Border Foto Utama Beranda (Lengkung 4:5)",
    hint: "Geser atau zoom foto agar bagian utama terlihat jelas di dalam bingkai lengkung, tanpa tertutup label \"Akses 24 jam\" & \"Dapur bersama\".",
    outW: 800,
    outH: 1000,
    aspect: 4 / 5,
    stageBg: "bg-[#2F2F2E]",
    frameClass: "w-[240px] sm:w-[272px] aspect-[4/5]",
    radiusClass: "rounded-t-[999px] rounded-b-[20px]",
  },
  "hero-kitchen": {
    label: "Border Kartu Dapur Utama (160:114)",
    hint: "Sesuaikan posisi foto di dalam kartu putih kecil \"Dapur bersama\" pada bagian kanan atas Beranda.",
    outW: 640,
    outH: 456,
    aspect: 160 / 114,
    stageBg: "bg-[#2F2F2E]",
    frameClass: "w-[232px] sm:w-[260px] aspect-[160/114]",
    radiusClass: "rounded-[11px]",
  },
  "about-card": {
    label: "Border Foto Tentang Kami (12:5 Membulat)",
    hint: "Pratinjau ini memakai rasio kartu horizontal 12:5 dan sudut membulat sama persis seperti di bagian Tentang Kami.",
    outW: 1200,
    outH: 500,
    aspect: 12 / 5,
    stageBg: "bg-[#F6F2E8]",
    frameClass: "w-full max-w-[520px] aspect-[12/5]",
    radiusClass: "rounded-[24px]",
  },
  "room-card": {
    label: "Border Kartu Tipe Kamar (2:1)",
    hint: "Sesuaikan bagian utama kamar agar tampak proporsional di dalam bingkai kartu Tipe Kamar di halaman utama.",
    outW: 1200,
    outH: 600,
    aspect: 2 / 1,
    stageBg: "bg-[#EDEDEB]",
    frameClass: "w-full max-w-[480px] aspect-[2/1]",
    radiusClass: "rounded-t-[24px] rounded-b-[8px]",
  },
};

export default function ImageCropModal({
  open,
  imageSrc,
  preset,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  imageSrc: string | null;
  preset: CropPreset;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => Promise<void> | void;
}) {
  if (!open || !imageSrc) return null;

  return (
    <ImageCropModalContent
      key={`${preset}-${imageSrc}`}
      imageSrc={imageSrc}
      preset={preset}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}

function ImageCropModalContent({
  imageSrc,
  preset,
  onCancel,
  onConfirm,
}: {
  imageSrc: string;
  preset: CropPreset;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => Promise<void> | void;
}) {
  const cfg = CROP_PRESET_CONFIG[preset];
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [frameSize, setFrameSize] = useState({ w: 0, h: 0 });
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ w: rect.width, h: rect.height });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [preset]);

  const computeMetrics = useCallback(
    (nextZoom: number) => {
      const { w: fw, h: fh } = frameSize;
      const { w: nw, h: nh } = naturalSize;
      if (fw <= 0 || fh <= 0 || nw <= 0 || nh <= 0) {
        return { scale: 1, dispW: 0, dispH: 0, maxX: 0, maxY: 0 };
      }
      const baseScale = Math.max(fw / nw, fh / nh);
      const scale = baseScale * nextZoom;
      const dispW = nw * scale;
      const dispH = nh * scale;
      const maxX = Math.max(0, (dispW - fw) / 2);
      const maxY = Math.max(0, (dispH - fh) / 2);
      return { scale, dispW, dispH, maxX, maxY };
    },
    [frameSize, naturalSize]
  );

  const clampOffsets = useCallback(
    (x: number, y: number, nextZoom: number) => {
      const { maxX, maxY } = computeMetrics(nextZoom);
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    [computeMetrics]
  );

  useEffect(() => {
    function handleMove(e: PointerEvent) {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setOffset(
        clampOffsets(
          dragRef.current.origX + dx,
          dragRef.current.origY + dy,
          zoom
        )
      );
    }

    function handleUp() {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      setDragging(false);
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [clampOffsets, zoom]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        onCancel();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel, submitting]);

  const { dispW, dispH } = computeMetrics(zoom);
  const ready = dispW > 0 && dispH > 0;

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!ready || submitting) return;
    e.preventDefault();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    setDragging(true);
  }

  function handleZoomChange(nextZoom: number) {
    setZoom(nextZoom);
    setOffset((prev) => clampOffsets(prev.x, prev.y, nextZoom));
  }

  async function handleConfirm() {
    const imgEl = imgRef.current;
    if (!imgEl || !ready || frameSize.w <= 0) return;

    setError("");
    setSubmitting(true);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = cfg.outW;
      canvas.height = cfg.outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Browser tidak mendukung pemrosesan gambar.");
      }

      const ratio = cfg.outW / frameSize.w;
      const drawX = ((frameSize.w - dispW) / 2 + offset.x) * ratio;
      const drawY = ((frameSize.h - dispH) / 2 + offset.y) * ratio;
      const drawW = dispW * ratio;
      const drawH = dispH * ratio;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, cfg.outW, cfg.outH);
      ctx.drawImage(imgEl, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve, reject) => {
        try {
          canvas.toBlob((result) => resolve(result), "image/jpeg", 0.9);
        } catch (err) {
          reject(err);
        }
      });

      if (!blob) {
        throw new Error("Gagal menghasilkan gambar terpotong.");
      }

      const croppedFile = new File([blob], "photo.jpg", {
        type: "image/jpeg",
      });
      await onConfirm(croppedFile);
    } catch (err) {
      const isSecurity =
        err instanceof DOMException && err.name === "SecurityError";
      setError(
        isSecurity
          ? "Foto eksternal tidak dapat diproses ulang karena pembatasan CORS. Silakan pilih file foto langsung dari perangkat Anda."
          : err instanceof Error
          ? err.message
          : "Gagal memproses atau mengunggah foto."
      );
      setSubmitting(false);
    }
  }

  const isExternalHttps = imageSrc.startsWith("https://");

  const frameBox = (
    <div
      ref={frameRef}
      onPointerDown={handlePointerDown}
      className={`relative ${cfg.frameClass} ${cfg.radiusClass} overflow-hidden bg-stone-300 select-none touch-none ${
        ready ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""
      }`}
    >
      <img
        ref={imgRef}
        src={imageSrc}
        alt="Penyesuaian posisi foto"
        crossOrigin={isExternalHttps ? "anonymous" : undefined}
        onLoad={(e) => {
          const target = e.currentTarget;
          if (target.naturalWidth > 0 && target.naturalHeight > 0) {
            setNaturalSize({
              w: target.naturalWidth,
              h: target.naturalHeight,
            });
          }
        }}
        onError={() =>
          setError("Gambar gagal dimuat untuk penyesuaian posisi.")
        }
        style={
          ready
            ? {
                width: `${dispW}px`,
                height: `${dispH}px`,
                left: "50%",
                top: "50%",
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }
            : {
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }
        }
        className="absolute max-w-none max-h-none select-none pointer-events-none"
      />

      {preset === "hero-arch" && (
        <>
          <div className="pointer-events-none absolute right-3 top-6 bg-[#F26A1B]/95 h-[28px] px-3.5 rounded-full flex items-center justify-center shadow">
            <span className="font-afacad font-semibold text-[12px] text-[#2F2F2E]">
              Akses 24 jam
            </span>
          </div>
          <div className="pointer-events-none absolute left-2 bottom-3 w-[86px] h-[64px] rounded-[12px] border-2 border-dashed border-white/85 bg-white/15 backdrop-blur-[1px] flex items-end p-1.5">
            <span className="font-afacad font-semibold text-[10px] leading-tight text-white">
              Area kartu dapur
            </span>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        className="w-full max-w-[660px] rounded-[24px] bg-white p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-afacad font-bold text-[24px] leading-tight text-[#1A1A1A]">
              Sesuaikan Tampilan Border Landing Page
            </h3>
            <p className="font-flux text-[14px] font-semibold text-[#F26A1B]">
              {cfg.label}
            </p>
            <p className="font-flux text-[14px] leading-[20px] text-[#6B6A66]">
              {cfg.hint}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            aria-label="Tutup modal penyesuaian foto"
            className="size-9 rounded-full bg-[#F2F2EE] hover:bg-[#E5E5E0] text-[#1A1A1A] text-xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Stage Pratinjau Sesuai Background & Border Landing Page */}
        <div
          className={`${cfg.stageBg} rounded-[20px] p-5 sm:p-7 flex flex-col items-center justify-center gap-3`}
        >
          {preset === "hero-kitchen" ? (
            <div className="bg-white rounded-[18px] p-3 pb-3.5 shadow-xl flex flex-col items-start">
              {frameBox}
              <p className="font-afacad font-semibold text-[18px] leading-[1.25] text-[#2F2F2E] mt-2">
                Dapur bersama
              </p>
            </div>
          ) : (
            frameBox
          )}
          <span
            className={`font-flux text-[13px] ${
              cfg.stageBg === "bg-[#2F2F2E]"
                ? "text-white/75"
                : "text-[#6B6A66]"
            }`}
          >
            Seret foto di dalam bingkai untuk mengatur posisi
          </span>
        </div>

        {/* Kontrol Zoom & Reset */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-[#FAFAF8] border border-[#E6E6E2] rounded-[16px] px-4 py-3">
          <div className="flex-1 flex items-center gap-3">
            <ZoomOut className="size-4 text-[#6B6A66] shrink-0" />
            <input
              type="range"
              min={1}
              max={2.5}
              step={0.02}
              value={zoom}
              disabled={!ready || submitting}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              aria-label="Perbesar atau perkecil foto"
              className="flex-1 accent-[#F26A1B] cursor-pointer"
            />
            <ZoomIn className="size-4 text-[#6B6A66] shrink-0" />
            <span className="font-flux text-[13px] text-[#555555] w-11 text-right tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <button
            type="button"
            disabled={!ready || submitting}
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-[10px] border border-[#E2E2E0] bg-white hover:bg-[#F2F2EE] font-flux font-semibold text-[13px] text-[#1A1A1A] transition cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset Posisi</span>
          </button>
        </div>

        {error && (
          <div className="rounded-[12px] bg-[#FEF3F2] border border-[#FDA29B] px-4 py-3 font-flux text-[14px] text-[#B42318]">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-1">
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="h-[44px] px-5 rounded-full border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-afacad font-medium text-[17px] text-[#1A1A1A] transition cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!ready || submitting}
            onClick={handleConfirm}
            className="h-[44px] px-6 rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            {submitting && <Loader2 className="size-4 animate-spin shrink-0" />}
            <span>{submitting ? "Mengunggah..." : "Terapkan & Unggah"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
