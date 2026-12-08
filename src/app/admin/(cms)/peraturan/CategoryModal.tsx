"use client";

import { useEffect, useState } from "react";
import { GripVertical, Plus, Trash2, X } from "lucide-react";
import {
  RULE_COLOR_META,
  type RuleCategoryDTO,
  type RuleColorKey,
} from "@/lib/rules-repo";

const SWATCH_ORDER: RuleColorKey[] = [
  "clementine",
  "terracotta",
  "sage",
  "oat",
];

interface DraftRuleRow {
  key: string;
  text: string;
}

export default function CategoryModal({
  open,
  category,
  onCancel,
  onSubmit,
  saving,
}: {
  open: boolean;
  category: RuleCategoryDTO | null;
  onCancel: () => void;
  onSubmit: (payload: {
    name: string;
    shortDesc: string;
    colorKey: RuleColorKey;
    rules: string[];
  }) => Promise<void> | void;
  saving: boolean;
}) {
  if (!open) return null;

  return (
    <CategoryModalInner
      key={category ? `edit-${category.id}` : "add-new"}
      category={category}
      onCancel={onCancel}
      onSubmit={onSubmit}
      saving={saving}
    />
  );
}

function CategoryModalInner({
  category,
  onCancel,
  onSubmit,
  saving,
}: {
  category: RuleCategoryDTO | null;
  onCancel: () => void;
  onSubmit: (payload: {
    name: string;
    shortDesc: string;
    colorKey: RuleColorKey;
    rules: string[];
  }) => Promise<void> | void;
  saving: boolean;
}) {
  const [name, setName] = useState(category?.name || "");
  const [shortDesc, setShortDesc] = useState(category?.shortDesc || "");
  const [colorKey, setColorKey] = useState<RuleColorKey>(
    category?.colorKey || "clementine"
  );
  const [draftRules, setDraftRules] = useState<DraftRuleRow[]>(() =>
    category && category.rules.length > 0
      ? category.rules.map((r, i) => ({
          key: `r-${r.id}-${i}`,
          text: r.content,
        }))
      : [{ key: "init-1", text: "" }]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [saving, onCancel]);

  function handleAddRuleRow() {
    setDraftRules((prev) => [
      ...prev,
      { key: `new-${Date.now()}-${prev.length}`, text: "" },
    ]);
  }

  function handleChangeRuleRow(index: number, val: string) {
    setDraftRules((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, text: val } : row))
    );
  }

  function handleRemoveRuleRow(index: number) {
    setDraftRules((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleDropRuleRow(targetIndex: number) {
    if (dragIdx === null || dragIdx === targetIndex) {
      setDragIdx(null);
      return;
    }
    setDraftRules((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIdx, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIdx(null);
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextErrors.name = "Nama kategori wajib diisi.";
    }
    if (shortDesc.trim().length < 2) {
      nextErrors.shortDesc = "Deskripsi wajib diisi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const cleanedRules = draftRules
      .map((r) => r.text.trim())
      .filter((t) => t.length > 0);

    await onSubmit({
      name: name.trim(),
      shortDesc: shortDesc.trim(),
      colorKey,
      rules: cleanedRules,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={() => {
        if (!saving) onCancel();
      }}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleFormSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] max-h-[90vh] overflow-y-auto rounded-[24px] bg-white p-6 sm:p-[28px] shadow-2xl space-y-5"
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-afacad font-bold text-[24px] leading-[30px] text-[#1A1A1A]">
            {category
              ? "Edit Kategori Peraturan"
              : "Tambah Kategori Peraturan"}
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            aria-label="Tutup dialog"
            className="size-8 rounded-full hover:bg-[#F5F5F3] flex items-center justify-center text-[#555555] cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Nama Kategori */}
        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
            Nama Kategori
          </label>
          <input
            type="text"
            placeholder="Mis. Aturan Tamu"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
            }}
            className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:outline-none ${
              errors.name
                ? "bg-[#FEF3F2] border-[1.5px] border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
            }`}
          />
          {errors.name && (
            <p className="font-flux text-[13px] text-[#D92D20]">
              {errors.name}
            </p>
          )}
        </div>

        {/* Deskripsi Singkat */}
        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
            Deskripsi Singkat
          </label>
          <input
            type="text"
            placeholder="Mis. Kunjungan dan menginap"
            value={shortDesc}
            onChange={(e) => {
              setShortDesc(e.target.value);
              if (errors.shortDesc)
                setErrors((prev) => ({ ...prev, shortDesc: "" }));
            }}
            className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:outline-none ${
              errors.shortDesc
                ? "bg-[#FEF3F2] border-[1.5px] border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
            }`}
          />
          {errors.shortDesc && (
            <p className="font-flux text-[13px] text-[#D92D20]">
              {errors.shortDesc}
            </p>
          )}
        </div>

        {/* Warna Kartu (4 Swatch) */}
        <div className="space-y-2">
          <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
            Warna Kartu
          </label>
          <div className="flex items-center gap-3">
            {SWATCH_ORDER.map((key) => {
              const meta = RULE_COLOR_META[key];
              const selected = colorKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColorKey(key)}
                  aria-label={`Pilih warna ${meta.label}`}
                  style={{ backgroundColor: meta.hex }}
                  className={`size-[40px] rounded-full transition cursor-pointer ${
                    selected
                      ? "ring-2 ring-offset-2 ring-[#F26A1B] scale-105"
                      : "opacity-85 hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Aturan di kategori ini */}
        <div className="space-y-2.5">
          <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
            Aturan di kategori ini
          </label>

          <div className="space-y-2 max-h-[230px] overflow-y-auto pr-1">
            {draftRules.map((row, idx) => (
              <div
                key={row.key}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropRuleRow(idx)}
                onDragEnd={() => setDragIdx(null)}
                className="flex items-center gap-2"
              >
                <span
                  className="text-[#8A8984] cursor-grab active:cursor-grabbing shrink-0"
                  title="Seret untuk mengubah urutan"
                >
                  <GripVertical className="size-4" />
                </span>
                <input
                  type="text"
                  placeholder={`Aturan #${idx + 1}...`}
                  value={row.text}
                  onChange={(e) => handleChangeRuleRow(idx, e.target.value)}
                  className="flex-1 h-[42px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-3.5 font-flux text-[15px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveRuleRow(idx)}
                  aria-label="Hapus baris aturan"
                  className="p-2 text-[#D92D20] hover:bg-[#FEF3F2] rounded-lg transition cursor-pointer shrink-0"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddRuleRow}
            className="w-full h-[42px] rounded-[12px] border border-dashed border-[#D6D6D2] hover:border-[#F26A1B] hover:bg-[#FEF0E7]/40 font-flux font-semibold text-[15px] text-[#C2410C] flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Tambah aturan</span>
          </button>
        </div>

        {/* Footer Modal */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="h-[44px] px-[20px] rounded-full border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-afacad font-medium text-[17px] text-[#1A1A1A] transition cursor-pointer disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-[44px] px-[24px] rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white transition cursor-pointer disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Kategori"}
          </button>
        </div>
      </form>
    </div>
  );
}
