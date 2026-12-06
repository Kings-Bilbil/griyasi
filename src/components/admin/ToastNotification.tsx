"use client";

import { useEffect } from "react";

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
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 right-5 z-50 w-[340px] max-w-[calc(100vw-2rem)] bg-white border border-[#E2E2E0] rounded-[16px] shadow-[0_4px_16px_0_rgba(26,26,26,0.1)] overflow-hidden pl-5 pr-4 py-4 flex items-center gap-3"
    >
      {/* Aksen garis kiri 5px */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-[5px] ${
          isError ? "bg-[#D92D20]" : "bg-[#16A34A]"
        }`}
      />

      {/* Lingkaran ikon status */}
      <div
        className={`size-[34px] rounded-full flex items-center justify-center shrink-0 font-bold text-[19px] ${
          isError
            ? "bg-[#FEF3F2] text-[#D92D20]"
            : "bg-[#E6F4EA] text-[#16A34A]"
        }`}
      >
        {isError ? "!" : "✓"}
      </div>

      {/* Pesan */}
      <div className="flex-1 min-w-0">
        <p className="font-afacad font-bold text-[17px] leading-[22px] text-[#1A1A1A]">
          {toast.title}
        </p>
        <p className="font-flux text-[15px] leading-[20px] text-[#6B6A66]">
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
    </div>
  );
}
