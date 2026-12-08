"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export interface ToastState {
  type: "success" | "error";
  title: string;
  message: string;
}

export default function ToastNotification({
  toast,
  onClose,
}: {
  toast: ToastState | null;
  onClose: () => void;
}) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => onCloseRef.current(), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast || typeof document === "undefined") return null;

  const isError = toast.type === "error";

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[76px] right-4 md:top-[26px] md:right-[32px] z-[60] cms-toast-enter w-[320px] sm:w-[356px] max-w-[calc(100vw-2rem)] bg-white border border-[#E2E2E0] rounded-[14px] shadow-[0_8px_24px_0_rgba(26,26,26,0.12)] overflow-hidden pl-4 pr-3.5 py-2.5 flex items-center gap-3"
    >
      {/* Aksen garis kiri 5px */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-[5px] ${
          isError ? "bg-[#D92D20]" : "bg-[#16A34A]"
        }`}
      />

      {/* Lingkaran ikon status */}
      <div
        className={`size-[32px] rounded-full flex items-center justify-center shrink-0 font-bold text-[18px] ${
          isError
            ? "bg-[#FEF3F2] text-[#D92D20]"
            : "bg-[#E6F4EA] text-[#16A34A]"
        }`}
      >
        {isError ? "!" : "✓"}
      </div>

      {/* Pesan */}
      <div className="flex-1 min-w-0">
        <p className="font-afacad font-bold text-[16px] leading-[20px] text-[#1A1A1A]">
          {toast.title}
        </p>
        <p className="font-flux text-[14px] leading-[18px] text-[#6B6A66]">
          {toast.message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="text-[#8A8984] hover:text-[#1A1A1A] text-lg leading-none px-1 cursor-pointer"
      >
        ×
      </button>
    </div>,
    document.body
  );
}
