"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

export type CropPreset =
  | "hero-banner"
  | "hero-arch"
  | "hero-kitchen"
  | "about-card"
  | "room-card"
  | "room-detail";

interface PresetConfig {
  label: string;
  hint: string;
  outW: number;
  outH: number;
  aspect: number;
  stageBg: string;
  frameClass: string;
  radiusClass: string;
  preserveTransparency?: boolean;
}

export const CROP_PRESET_CONFIG: Record<CropPreset, PresetConfig> = {
  "hero-banner": {
    label: "Foto Utama Beranda (Hero 19:12)",
    hint: "Geser atau zoom foto agar rumah tampak pas. Disarankan PNG transparan agar menyatu mulus dengan latar putih beranda.",
    outW: 1200,
    outH: 758,
    aspect: 950 / 600,
    stageBg: "bg-white border border-[#E6E6E2]",
    frameClass: "w-full max-w-[520px] aspect-[950/600]",
    radiusClass: "rounded-[18px]",
    preserveTransparency: true,
  },
  "hero-arch": {
    label: "Border Foto Utama Beranda (Lengkung 4:5)",
    hint: "Geser atau zoom foto agar bagian utama terlihat jelas di dalam bingkai lengkung, tanpa tertutup label \"Akses 24 jam\" & \"Dapur bersama\".",
    outW: 800,
    outH: 1000,
    aspect: 4 / 5,
    stageBg: "bg-[#2F2F2E]",
    frameClass: "w-full max-w-[240px] sm:max-w-[272px] aspect-[4/5]",
    radiusClass: "rounded-t-[999px] rounded-b-[20px]",
  },
  "hero-kitchen": {
    label: "Border Kartu Dapur Utama (160:114)",
    hint: "Sesuaikan posisi foto di dalam kartu putih kecil \"Dapur bersama\" pada bagian kanan atas Beranda.",
    outW: 640,
    outH: 456,
    aspect: 160 / 114,
    stageBg: "bg-[#2F2F2E]",
    frameClass: "w-full max-w-[232px] sm:max-w-[260px] aspect-[160/114]",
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
    label: "Border Foto Sampul Kartu Kamar (2:1)",
    hint: "Sesuaikan posisi foto untuk tampilan Sampul pada kartu Tipe Kamar di halaman utama (rasio 2:1).",
    outW: 1200,
    outH: 600,
    aspect: 2 / 1,
    stageBg: "bg-[#EDEDEB]",
    frameClass: "w-full max-w-[480px] aspect-[2/1]",
    radiusClass: "rounded-t-[24px] rounded-b-[12px] border-[3px] border-[#E07A1F]",
  },
  "room-detail": {
    label: "Border Foto Lihat Detail (Pop-up ~1:1)",
    hint: "Sesuaikan posisi foto agar tampak proporsional di dalam bingkai pop-up Lihat Detail Kamar (472 × 460).",
    outW: 944,
    outH: 920,
    aspect: 472 / 460,
    stageBg: "bg-[#F5F5F3] border border-[#E6E6E2]",
    frameClass: "w-full max-w-[300px] sm:max-w-[340px] aspect-[472/460]",
    radiusClass: "rounded-[20px]",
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

  const zoomRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const pinchRef = useRef({
    active: false,
    startDist: 0,
    startZoom: 1,
    startMidX: 0,
    startMidY: 0,
    origX: 0,
    origY: 0,
  });

  // Pastikan gambar yang sudah ter-cache di browser HP langsung terdeteksi ukurannya
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    }
  }, [imageSrc]);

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
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        onCancel();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel, submitting]);

  const { dispW, dispH, maxX, maxY } = computeMetrics(zoom);
  const ready = dispW > 0 && dispH > 0;
  const canPan = maxX > 1 || maxY > 1;

  function applyOffset(next: { x: number; y: number }) {
    offsetRef.current = next;
    setOffset(next);
  }

  function applyZoom(nextZoom: number, nextOffset?: { x: number; y: number }) {
    const clampedZoom = Math.max(1, Math.min(2.5, nextZoom));
    zoomRef.current = clampedZoom;
    setZoom(clampedZoom);
    const clampedOffset = clampOffsets(
      nextOffset ? nextOffset.x : offsetRef.current.x,
      nextOffset ? nextOffset.y : offsetRef.current.y,
      clampedZoom
    );
    applyOffset(clampedOffset);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!ready || submitting) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Abaikan jika browser menolak pointer capture
    }

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      pinchRef.current.active = false;
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origX: offsetRef.current.x,
        origY: offsetRef.current.y,
      };
      setDragging(true);
    } else if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const startDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      dragRef.current.active = false;
      pinchRef.current = {
        active: true,
        startDist,
        startZoom: zoomRef.current,
        startMidX: (p1.x + p2.x) / 2,
        startMidY: (p1.y + p2.y) / 2,
        origX: offsetRef.current.x,
        origY: offsetRef.current.y,
      };
      setDragging(true);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(e.pointerId)) return;
    e.preventDefault();
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size >= 2 && pinchRef.current.active) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;

      if (pinchRef.current.startDist > 0) {
        const nextZoom =
          pinchRef.current.startZoom * (dist / pinchRef.current.startDist);
        const dx = midX - pinchRef.current.startMidX;
        const dy = midY - pinchRef.current.startMidY;
        applyZoom(nextZoom, {
          x: pinchRef.current.origX + dx,
          y: pinchRef.current.origY + dy,
        });
      }
      return;
    }

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      applyOffset(
        clampOffsets(
          dragRef.current.origX + dx,
          dragRef.current.origY + dy,
          zoomRef.current
        )
      );
    }
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.delete(e.pointerId);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Abaikan jika pointer capture sudah dilepas
    }

    if (pointersRef.current.size === 1) {
      const [remaining] = Array.from(pointersRef.current.values());
      pinchRef.current.active = false;
      dragRef.current = {
        active: true,
        startX: remaining.x,
        startY: remaining.y,
        origX: offsetRef.current.x,
        origY: offsetRef.current.y,
      };
      setDragging(true);
    } else if (pointersRef.current.size === 0) {
      dragRef.current.active = false;
      pinchRef.current.active = false;
      setDragging(false);
    }
  }

  function handleZoomChange(nextZoom: number) {
    applyZoom(nextZoom);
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

      if (!cfg.preserveTransparency) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, cfg.outW, cfg.outH);
      } else {
        ctx.clearRect(0, 0, cfg.outW, cfg.outH);
      }
      ctx.drawImage(imgEl, drawX, drawY, drawW, drawH);

      const exportBlob = (mimeType: string, quality?: number) =>
        new Promise<Blob | null>((resolve, reject) => {
          try {
            canvas.toBlob((result) => resolve(result), mimeType, quality);
          } catch (err) {
            reject(err);
          }
        });

      let blob: Blob | null = null;
      let ext = "jpg";
      let finalMime = "image/jpeg";

      if (cfg.preserveTransparency) {
        // Prioritaskan WebP transparan agar jauh lebih ringan (~6-10x lebih kecil dari PNG)
        const webpBlob = await exportBlob("image/webp", 0.86);
        if (webpBlob && webpBlob.type === "image/webp") {
          blob = webpBlob;
          ext = "webp";
          finalMime = "image/webp";
          if (blob.size > 3.5 * 1024 * 1024) {
            const smallerWebp = await exportBlob("image/webp", 0.78);
            if (smallerWebp && smallerWebp.type === "image/webp") {
              blob = smallerWebp;
            }
          }
        } else {
          blob = await exportBlob("image/png");
          ext = "png";
          finalMime = "image/png";
        }
      } else {
        blob = await exportBlob("image/jpeg", 0.84);
        if (blob && blob.size > 3.5 * 1024 * 1024) {
          const smallerJpeg = await exportBlob("image/jpeg", 0.74);
          if (smallerJpeg) {
            blob = smallerJpeg;
          }
        }
      }

      if (!blob) {
        throw new Error("Gagal menghasilkan gambar terpotong.");
      }

      const croppedFile = new File([blob], `photo.${ext}`, {
        type: finalMime,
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
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      style={
        cfg.preserveTransparency
          ? {
              touchAction: "none",
              backgroundImage:
                "linear-gradient(45deg, #ECECE8 25%, transparent 25%), linear-gradient(-45deg, #ECECE8 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ECECE8 75%), linear-gradient(-45deg, transparent 75%, #ECECE8 75%)",
              backgroundSize: "20px 20px",
              backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
              backgroundColor: "#FAFAF8",
            }
          : { touchAction: "none" }
      }
      className={`relative ${cfg.frameClass} ${cfg.radiusClass} overflow-hidden ${
        cfg.preserveTransparency ? "border border-[#E2E2E0]" : "bg-stone-300"
      } select-none touch-none ${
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
        className="w-full max-w-[660px] rounded-[24px] bg-white p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 max-h-[92vh] overflow-y-auto overscroll-contain"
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
          className={`${cfg.stageBg} rounded-[20px] p-3.5 sm:p-7 flex flex-col items-center justify-center gap-3`}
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
            className={`font-flux text-[13px] text-center ${
              cfg.stageBg === "bg-[#2F2F2E]"
                ? "text-white/75"
                : "text-[#6B6A66]"
            }`}
          >
            {ready && !canPan
              ? "Foto sudah pas penuh dengan bingkai — perbesar slider Zoom atau cubit 2 jari untuk menggeser posisi"
              : "Seret foto untuk mengatur posisi · Cubit 2 jari atau geser Zoom untuk memperbesar"}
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
              applyZoom(1, { x: 0, y: 0 });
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
