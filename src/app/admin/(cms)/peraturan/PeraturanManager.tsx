"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  addRuleItem,
  deleteRuleCategory,
  deleteRuleItem,
  saveRuleCategory,
  saveRulesChanges,
  updateRuleItem,
} from "./actions";
import {
  RULE_COLOR_META,
  type RuleCategoryDTO,
  type RuleColorKey,
} from "@/lib/rules-repo";
import CategoryModal from "./CategoryModal";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import ToastNotification, {
  type ToastState,
} from "@/components/admin/ToastNotification";

export default function PeraturanManager({
  initialCategories,
}: {
  initialCategories: RuleCategoryDTO[];
}) {
  const router = useRouter();
  const [categories, setCategories] =
    useState<RuleCategoryDTO[]>(initialCategories);
  const [expandedMap, setExpandedMap] = useState<Record<number, boolean>>(() =>
    initialCategories[0] ? { [initialCategories[0].id]: true } : {}
  );

  const [hasOrderChanges, setHasOrderChanges] = useState(false);

  // Sync when server data refreshes after mutations without wiping unsaved local order
  const [syncedSource, setSyncedSource] = useState(initialCategories);
  if (initialCategories !== syncedSource) {
    setSyncedSource(initialCategories);
    if (!hasOrderChanges) {
      setCategories(initialCategories);
    } else {
      const serverById = new Map(initialCategories.map((c) => [c.id, c]));
      const merged: RuleCategoryDTO[] = [];
      for (const localCat of categories) {
        const srvCat = serverById.get(localCat.id);
        if (!srvCat) continue;
        const srvRuleById = new Map(srvCat.rules.map((r) => [r.id, r]));
        const orderedRules = localCat.rules
          .map((lr) => srvRuleById.get(lr.id))
          .filter((r): r is NonNullable<typeof r> => Boolean(r));
        const seenRuleIds = new Set(orderedRules.map((r) => r.id));
        const extraRules = srvCat.rules.filter((r) => !seenRuleIds.has(r.id));
        merged.push({ ...srvCat, rules: [...orderedRules, ...extraRules] });
        serverById.delete(localCat.id);
      }
      for (const extraCat of initialCategories) {
        if (serverById.has(extraCat.id)) {
          merged.push(extraCat);
        }
      }
      setCategories(merged);
    }
  }
  const [savingAll, setSavingAll] = useState(false);

  // Modal Tambah/Edit Kategori
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<RuleCategoryDTO | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);

  // Modal Hapus Kategori
  const [deleteTarget, setDeleteTarget] = useState<RuleCategoryDTO | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  // Inline tambah & edit item aturan
  const [newRuleInputs, setNewRuleInputs] = useState<Record<number, string>>(
    {}
  );
  const [addingRuleCatId, setAddingRuleCatId] = useState<number | null>(null);
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [editingRuleText, setEditingRuleText] = useState("");
  const [savingRuleId, setSavingRuleId] = useState<number | null>(null);

  // Drag-and-drop Kategori & Item Aturan
  const [dragCatIndex, setDragCatIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [dragRuleInfo, setDragRuleInfo] = useState<{
    categoryId: number;
    index: number;
  } | null>(null);

  const [toast, setToast] = useState<ToastState | null>(null);

  function toggleExpand(catId: number) {
    setExpandedMap((prev) => ({ ...prev, [catId]: !prev[catId] }));
  }

  function handleMoveCategory(index: number, delta: -1 | 1) {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    setCategories(next);
    setHasOrderChanges(true);
  }

  function handleCategoryDrop(targetIndex: number) {
    if (dragCatIndex === null || dragCatIndex === targetIndex) {
      setDragCatIndex(null);
      setDropTargetIndex(null);
      return;
    }
    const next = [...categories];
    const [moved] = next.splice(dragCatIndex, 1);
    next.splice(targetIndex, 0, moved);
    setDragCatIndex(null);
    setDropTargetIndex(null);
    setCategories(next);
    setHasOrderChanges(true);
  }

  async function handleSaveAllChanges() {
    setSavingAll(true);
    try {
      const res = await saveRulesChanges({
        categoryIds: categories.map((c) => c.id),
        ruleOrders: categories.map((c) => ({
          categoryId: c.id,
          ruleIds: c.rules.map((r) => r.id),
        })),
        inlineEdit:
          editingRuleId !== null
            ? { ruleId: editingRuleId, content: editingRuleText }
            : null,
      });

      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menyimpan perubahan",
          message: res.error,
        });
        return;
      }

      if (editingRuleId !== null) {
        setEditingRuleId(null);
        setEditingRuleText("");
      }
      setHasOrderChanges(false);
      setToast({
        type: "success",
        title: "Perubahan berhasil disimpan",
        message: "Peraturan kost di web profil sudah diperbarui.",
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menyimpan perubahan",
        message: "Terjadi kesalahan koneksi saat menyimpan peraturan.",
      });
    } finally {
      setSavingAll(false);
    }
  }

  async function handleModalSubmit(payload: {
    name: string;
    shortDesc: string;
    colorKey: RuleColorKey;
    rules: string[];
  }) {
    setSavingCategory(true);
    try {
      const res = await saveRuleCategory(
        editingCategory ? editingCategory.id : null,
        payload
      );
      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menyimpan kategori",
          message: res.error,
        });
        return;
      }

      setModalOpen(false);
      setEditingCategory(null);
      setToast({
        type: "success",
        title: "Perubahan berhasil disimpan",
        message: editingCategory
          ? "Kategori peraturan diperbarui."
          : "Kategori peraturan baru ditambahkan.",
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menyimpan kategori",
        message: "Terjadi kesalahan koneksi.",
      });
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleConfirmDeleteCategory() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteRuleCategory(deleteTarget.id);
      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menghapus kategori",
          message: res.error,
        });
        return;
      }
      setToast({
        type: "success",
        title: "Kategori dihapus",
        message: `Kategori "${deleteTarget.name}" dan aturannya telah dihapus.`,
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menghapus kategori",
        message: "Terjadi kesalahan koneksi.",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  async function handleAddRule(catId: number) {
    const text = (newRuleInputs[catId] || "").trim();
    if (text.length < 2) {
      setToast({
        type: "error",
        title: "Teks aturan terlalu pendek",
        message: "Masukkan minimal 2 karakter untuk aturan baru.",
      });
      return;
    }

    setAddingRuleCatId(catId);
    try {
      const res = await addRuleItem(catId, text);
      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menambah aturan",
          message: res.error,
        });
        return;
      }
      setNewRuleInputs((prev) => ({ ...prev, [catId]: "" }));
      setToast({
        type: "success",
        title: "Aturan ditambahkan",
        message: `"${text}" berhasil ditambahkan.`,
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menambah aturan",
        message: "Terjadi kesalahan koneksi saat menambah aturan.",
      });
    } finally {
      setAddingRuleCatId(null);
    }
  }

  async function handleSaveInlineRule(ruleId: number) {
    const clean = editingRuleText.trim();
    if (clean.length < 2) {
      setToast({
        type: "error",
        title: "Aturan tidak valid",
        message: "Teks aturan minimal 2 karakter.",
      });
      return;
    }

    setSavingRuleId(ruleId);
    try {
      const res = await updateRuleItem(ruleId, clean);
      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal memperbarui aturan",
          message: res.error,
        });
        return;
      }
      setEditingRuleId(null);
      setEditingRuleText("");
      setToast({
        type: "success",
        title: "Aturan diperbarui",
        message: "Perubahan aturan berhasil disimpan.",
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal memperbarui aturan",
        message: "Terjadi kesalahan koneksi saat memperbarui aturan.",
      });
    } finally {
      setSavingRuleId(null);
    }
  }

  async function handleDeleteRule(ruleId: number) {
    setSavingRuleId(ruleId);
    try {
      const res = await deleteRuleItem(ruleId);
      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menghapus aturan",
          message: res.error,
        });
        return;
      }
      setToast({
        type: "success",
        title: "Aturan dihapus",
        message: "Butir aturan telah dihapus dari kategori.",
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menghapus aturan",
        message: "Terjadi kesalahan koneksi saat menghapus aturan.",
      });
    } finally {
      setSavingRuleId(null);
    }
  }

  function handleDropRuleInCategory(
    categoryId: number,
    targetIndex: number
  ) {
    if (
      !dragRuleInfo ||
      dragRuleInfo.categoryId !== categoryId ||
      dragRuleInfo.index === targetIndex
    ) {
      setDragRuleInfo(null);
      return;
    }

    const cat = categories.find((c) => c.id === categoryId);
    if (!cat) {
      setDragRuleInfo(null);
      return;
    }

    const reordered = [...cat.rules];
    const [moved] = reordered.splice(dragRuleInfo.index, 1);
    reordered.splice(targetIndex, 0, moved);

    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, rules: reordered } : c))
    );
    setDragRuleInfo(null);
    setHasOrderChanges(true);
  }

  return (
    <div className="space-y-6">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      <CategoryModal
        open={modalOpen}
        category={editingCategory}
        saving={savingCategory}
        onCancel={() => {
          setModalOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleModalSubmit}
      />

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus kategori?"
        description={`Kategori "${deleteTarget?.name || ""}" beserta seluruh aturannya akan dihapus dari web profil. Tindakan ini tidak dapat dibatalkan.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDeleteCategory}
      />

      {/* Header Halaman */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-afacad font-bold text-[28px] sm:text-[36px] leading-[1.2] text-[#1A1A1A]">
              Peraturan Kost
            </h1>
            <p className="font-flux text-[15px] sm:text-[17px] leading-[24px] text-[#6B6A66]">
              Atur kategori dan aturan yang tampil di web profil. Seret untuk mengubah urutan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setModalOpen(true);
              }}
              className="flex-1 sm:flex-initial h-[44px] px-[20px] rounded-full border border-[#F26A1B] bg-white hover:bg-[#FEF0E7] font-afacad font-medium text-[17px] text-[#C2410C] inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
            >
              <Plus className="size-4" />
              <span>Tambah Kategori</span>
            </button>

            <button
              type="button"
              disabled={savingAll}
              onClick={handleSaveAllChanges}
              className="flex-1 sm:flex-initial h-[44px] px-[24px] rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white inline-flex items-center justify-center transition cursor-pointer disabled:opacity-60 shrink-0"
            >
              {savingAll ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>

        {(hasOrderChanges || editingRuleId !== null) && (
          <div className="rounded-[12px] bg-[#FEF7EC] border border-[#F7C873] px-4 py-2.5 font-flux text-[14px] text-[#9A5B13]">
            Ada perubahan yang belum disimpan — tekan{" "}
            <strong>Simpan Perubahan</strong> di pojok kanan atas agar tampil di web profil.
          </div>
        )}
      </div>

      {/* Daftar Kategori Peraturan */}
      {categories.length === 0 ? (
        <div className="rounded-[20px] bg-white p-10 text-center space-y-2">
          <p className="font-afacad font-bold text-[22px] text-[#1A1A1A]">
            Belum ada kategori peraturan
          </p>
          <p className="font-flux text-[15px] text-[#6B6A66]">
            Klik &ldquo;+ Tambah Kategori&rdquo; untuk membuat peraturan pertama.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {categories.map((cat, idx) => {
            const expanded = Boolean(expandedMap[cat.id]);
            const colorMeta = RULE_COLOR_META[cat.colorKey];
            const showDropTop =
              dropTargetIndex === idx &&
              dragCatIndex !== null &&
              dragCatIndex !== idx;

            return (
              <div key={cat.id} className="space-y-2">
                {showDropTop && (
                  <div className="h-[3px] w-full rounded-full bg-[#F26A1B]" />
                )}

                <section
                  draggable
                  onDragStart={(e) => {
                    // Cegah drag kategori jika sedang menyeret item aturan di dalam kartu
                    if (dragRuleInfo) {
                      e.preventDefault();
                      return;
                    }
                    setDragCatIndex(idx);
                  }}
                  onDragOver={(e) => {
                    if (dragCatIndex !== null) {
                      e.preventDefault();
                      setDropTargetIndex(idx);
                    }
                  }}
                  onDrop={() => {
                    if (dragCatIndex !== null) {
                      handleCategoryDrop(idx);
                    }
                  }}
                  onDragEnd={() => {
                    setDragCatIndex(null);
                    setDropTargetIndex(null);
                  }}
                  className={`rounded-[20px] bg-white border transition ${
                    dragCatIndex === idx
                      ? "border-[#F26A1B] shadow-lg opacity-85"
                      : "border-[#ECECE8]"
                  }`}
                >
                  {/* Header Kartu Kategori */}
                  <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="text-[#9A9892] cursor-grab active:cursor-grabbing shrink-0"
                        title="Seret untuk mengubah urutan kategori"
                      >
                        <GripVertical className="size-5" />
                      </span>

                      <span
                        style={{ backgroundColor: colorMeta.hex }}
                        className="size-3.5 rounded-full shrink-0"
                      />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="font-afacad font-bold text-[19px] sm:text-[21px] text-[#1A1A1A]">
                            {cat.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FEF0E7] text-[#C2410C] font-flux font-semibold text-[13px] whitespace-nowrap">
                            {cat.rules.length} aturan
                          </span>
                        </div>
                        <p className="font-flux text-[13px] text-[#6B6A66] truncate max-w-[420px]">
                          {cat.shortDesc}
                        </p>
                      </div>
                    </div>

                    {/* Aksi Kategori */}
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveCategory(idx, -1)}
                        aria-label={`Naikkan urutan ${cat.name}`}
                        className="size-8 rounded-full hover:bg-[#F5F5F3] flex items-center justify-center text-[#555555] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="size-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === categories.length - 1}
                        onClick={() => handleMoveCategory(idx, 1)}
                        aria-label={`Turunkan urutan ${cat.name}`}
                        className="size-8 rounded-full hover:bg-[#F5F5F3] flex items-center justify-center text-[#555555] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="size-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory(cat);
                          setModalOpen(true);
                        }}
                        className="h-[34px] px-3.5 rounded-full border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-flux font-semibold text-[14px] text-[#1A1A1A] transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="h-[34px] px-3.5 rounded-full border border-[#E2E2E0] bg-white hover:bg-[#FEF3F2] font-flux font-semibold text-[14px] text-[#D92D20] transition cursor-pointer"
                      >
                        Hapus
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpand(cat.id)}
                        aria-expanded={expanded}
                        aria-label={
                          expanded
                            ? `Tutup daftar aturan ${cat.name}`
                            : `Buka daftar aturan ${cat.name}`
                        }
                        className="size-8 rounded-full hover:bg-[#F5F5F3] flex items-center justify-center text-[#1A1A1A] cursor-pointer"
                      >
                        {expanded ? (
                          <ChevronUp className="size-5" />
                        ) : (
                          <ChevronDown className="size-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Isi Kartu saat Terbuka */}
                  {expanded && (
                    <div className="border-t border-[#ECECE8] px-4 sm:px-6 py-4 space-y-3">
                      {cat.rules.length === 0 ? (
                        <p className="font-flux text-[14px] text-[#6B6A66] py-1">
                          Belum ada butir aturan di kategori ini. Tambahkan di bawah.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {cat.rules.map((rule, rIdx) => {
                            const isEditingThis = editingRuleId === rule.id;
                            return (
                              <div
                                key={rule.id}
                                draggable={!isEditingThis}
                                onDragStart={(e) => {
                                  e.stopPropagation();
                                  setDragRuleInfo({
                                    categoryId: cat.id,
                                    index: rIdx,
                                  });
                                }}
                                onDragOver={(e) => {
                                  if (
                                    dragRuleInfo &&
                                    dragRuleInfo.categoryId === cat.id
                                  ) {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }
                                }}
                                onDrop={(e) => {
                                  e.stopPropagation();
                                  handleDropRuleInCategory(cat.id, rIdx);
                                }}
                                onDragEnd={() => setDragRuleInfo(null)}
                                className="rounded-[12px] border border-[#E6E6E2] bg-[#FAFAF8] px-3.5 py-2.5 flex items-center gap-3"
                              >
                                <span
                                  className="text-[#9A9892] cursor-grab active:cursor-grabbing shrink-0"
                                  title="Seret untuk mengubah urutan aturan"
                                >
                                  <GripVertical className="size-4" />
                                </span>

                                <span className="size-[28px] rounded-[8px] bg-[#EDEDEB] font-flux font-semibold text-[13px] text-[#555555] flex items-center justify-center shrink-0">
                                  {rIdx + 1}
                                </span>

                                {isEditingThis ? (
                                  <div className="flex-1 flex items-center gap-2 min-w-0">
                                    <input
                                      type="text"
                                      value={editingRuleText}
                                      onChange={(e) =>
                                        setEditingRuleText(e.target.value)
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          handleSaveInlineRule(rule.id);
                                        }
                                        if (e.key === "Escape") {
                                          setEditingRuleId(null);
                                        }
                                      }}
                                      autoFocus
                                      className="flex-1 h-[36px] rounded-[8px] bg-white border border-[#F26A1B] px-3 font-flux text-[15px] text-[#1A1A1A] focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      disabled={savingRuleId === rule.id}
                                      onClick={() =>
                                        handleSaveInlineRule(rule.id)
                                      }
                                      aria-label="Simpan perubahan aturan"
                                      className="p-1.5 rounded-lg bg-[#E6F4EA] text-[#15803D] hover:bg-[#d1ebd9] cursor-pointer"
                                    >
                                      <Check className="size-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingRuleId(null)}
                                      aria-label="Batal edit aturan"
                                      className="p-1.5 rounded-lg hover:bg-[#EDEDEB] text-[#6B6A66] cursor-pointer"
                                    >
                                      <X className="size-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <p className="flex-1 font-flux text-[15px] text-[#1A1A1A] min-w-0 break-words">
                                      {rule.content}
                                    </p>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingRuleId(rule.id);
                                          setEditingRuleText(rule.content);
                                        }}
                                        aria-label="Edit aturan"
                                        className="p-1.5 rounded-lg text-[#555555] hover:bg-[#EDEDEB] cursor-pointer"
                                      >
                                        <Pencil className="size-4" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={savingRuleId === rule.id}
                                        onClick={() => handleDeleteRule(rule.id)}
                                        aria-label="Hapus aturan"
                                        className="p-1.5 rounded-lg text-[#D92D20] hover:bg-[#FEF3F2] cursor-pointer disabled:opacity-50"
                                      >
                                        <Trash2 className="size-4" />
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Tambah aturan baru */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                        <input
                          type="text"
                          placeholder="Tambah aturan baru..."
                          value={newRuleInputs[cat.id] || ""}
                          onChange={(e) =>
                            setNewRuleInputs((prev) => ({
                              ...prev,
                              [cat.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddRule(cat.id);
                            }
                          }}
                          className="flex-1 h-[44px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-4 font-flux text-[15px] text-[#1A1A1A] placeholder:text-[#8A8984] focus:border-[#F26A1B] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={addingRuleCatId === cat.id}
                          onClick={() => handleAddRule(cat.id)}
                          className="h-[44px] px-7 rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[16px] text-white transition cursor-pointer disabled:opacity-60 shrink-0"
                        >
                          {addingRuleCatId === cat.id
                            ? "Menambah..."
                            : "Tambah"}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
