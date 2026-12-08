"use client";

import { useEffect } from "react";

export default function DeleteConfirmModal({
  open,
  title,
  description,
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open || loading) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={() => {
        if (!loading) onCancel();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-[24px] p-7 sm:p-[32px] w-full max-w-[460px] flex flex-col items-center text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="size-[56px] rounded-full bg-[#FEF3F2] flex items-center justify-center mb-4">
          <img
            src="/figma/cms-trash-can.svg"
            alt=""
            className="size-[26px] object-contain"
          />
        </div>

        <h3 className="font-afacad font-bold text-[24px] leading-[30px] text-[#1A1A1A]">
          {title}
        </h3>
        <p className="font-flux text-[15px] leading-[22px] text-[#6B6A66] mt-2">
          {description}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 w-full">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="h-[44px] rounded-[12px] border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-flux font-semibold text-[16px] text-[#1A1A1A] transition cursor-pointer disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="h-[44px] rounded-[12px] bg-[#D92D20] hover:bg-[#b42318] font-flux font-semibold text-[16px] text-white transition cursor-pointer disabled:opacity-60"
          >
            {loading ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
