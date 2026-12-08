"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  saveTestimonial,
  toggleTestimonialPublish,
  deleteTestimonial,
} from "./actions";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import ToastNotification, {
  type ToastState,
} from "@/components/admin/ToastNotification";

export interface TestimonialItem {
  id: number;
  authorName: string;
  authorRole: string;
  source?: string;
  rating: number;
  content: string;
  isPublished: boolean;
}

const SOURCE_OPTIONS = [
  "Ulasan Google",
  "WhatsApp",
  "Penghuni Langsung",
  "Instagram",
  "Lainnya",
];

export default function UlasanManager({ items }: { items: TestimonialItem[] }) {
  const router = useRouter();
  const [editId, setEditId] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [source, setSource] = useState("Ulasan Google");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const publishedCount = items.filter((i) => i.isPublished).length;
  const hiddenCount = items.length - publishedCount;

  function startEdit(item: TestimonialItem) {
    setEditId(item.id);
    setAuthorName(item.authorName);
    setAuthorRole(item.authorRole);
    setSource(item.source || "Ulasan Google");
    setRating(item.rating);
    setContent(item.content);
    setFieldErrors({});
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditId(null);
    setAuthorName("");
    setAuthorRole("");
    setSource("Ulasan Google");
    setRating(5);
    setContent("");
    setFieldErrors({});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (authorName.trim().length < 2) {
      errors.authorName = "Nama penghuni minimal 2 karakter.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setToast({
        type: "error",
        title: "Gagal menyimpan ulasan",
        message: "Nama penghuni minimal 2 karakter.",
      });
      return;
    }

    setFieldErrors({});
    setSaving(true);

    const editingItem = editId ? items.find((i) => i.id === editId) : null;
    try {
      const res = await saveTestimonial(editId, {
        authorName: authorName.trim(),
        authorRole: authorRole.trim(),
        source,
        rating,
        content: content.trim(),
        isPublished: editingItem ? editingItem.isPublished : true,
      });

      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menyimpan data",
          message: res.error,
        });
        return;
      }

      setToast({
        type: "success",
        title: "Perubahan berhasil disimpan",
        message: editId
          ? "Ulasan berhasil diperbarui."
          : "Ulasan baru ditambahkan.",
      });
      resetForm();
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menyimpan data",
        message: "Terjadi kesalahan koneksi saat menyimpan ulasan.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteTestimonial(deleteTarget.id);

      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menghapus ulasan",
          message: res.error,
        });
      } else {
        setToast({
          type: "success",
          title: "Ulasan dihapus",
          message: `Ulasan dari "${deleteTarget.authorName}" telah dihapus.`,
        });
        if (editId === deleteTarget.id) {
          resetForm();
        }
        router.refresh();
      }
    } catch {
      setToast({
        type: "error",
        title: "Gagal menghapus ulasan",
        message: "Terjadi kesalahan koneksi saat menghapus ulasan.",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus ulasan ini?"
        description={`Ulasan dari "${deleteTarget?.authorName || ""}" akan dihapus dari daftar dan dari web profil. Tindakan ini tidak dapat dibatalkan.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Header Halaman */}
      <div className="space-y-1">
        <h1 className="font-afacad font-bold text-[28px] sm:text-[36px] leading-[1.2] text-[#1A1A1A]">
          Kelola Ulasan Penghuni
        </h1>
        <p className="font-flux text-[15px] sm:text-[17px] leading-[24px] text-[#6B6A66]">
          Tambah, ubah, sembunyikan, atau hapus testimoni dari penghuni kost.
        </p>
      </div>

      {/* 3 Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[20px] bg-[#E07A1F] text-white px-6 py-4 space-y-0.5">
          <p className="font-flux text-[15px]">Total ulasan</p>
          <p className="font-afacad font-bold text-[32px] leading-[36px]">
            {items.length}
          </p>
          <p className="font-flux text-[15px] text-white/90">
            dari penghuni dan tamu
          </p>
        </div>

        <div className="rounded-[20px] bg-white px-6 py-4 space-y-0.5">
          <p className="font-flux text-[15px] text-[#1A1A1A]">Tampil di web</p>
          <p className="font-afacad font-bold text-[32px] leading-[36px] text-[#1A1A1A]">
            {publishedCount}
          </p>
          <p className="font-flux text-[15px] text-[#555555]">
            terlihat pengunjung
          </p>
        </div>

        <div className="rounded-[20px] bg-white px-6 py-4 space-y-0.5">
          <p className="font-flux text-[15px] text-[#1A1A1A]">Disembunyikan</p>
          <p className="font-afacad font-bold text-[32px] leading-[36px] text-[#1A1A1A]">
            {hiddenCount}
          </p>
          <p className="font-flux text-[15px] text-[#555555]">
            tidak tampil di web
          </p>
        </div>
      </div>

      {/* Form Tambah / Edit Ulasan (4 Kolom: Nama, Status (Opsional), Sumber, Rating) */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[20px] bg-white p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-afacad font-bold text-[22px] text-[#1A1A1A]">
            {editId ? "Edit Ulasan" : "Tambah Ulasan Baru"}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="font-flux font-semibold text-[14px] text-[#C2410C] hover:underline cursor-pointer"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
              Nama
            </label>
            <input
              type="text"
              placeholder="Rina"
              value={authorName}
              onChange={(e) => {
                setAuthorName(e.target.value);
                if (fieldErrors.authorName) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.authorName;
                    return next;
                  });
                }
              }}
              className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:outline-none ${
                fieldErrors.authorName
                  ? "bg-[#FEF3F2] border border-[#D92D20]"
                  : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
              }`}
            />
            {fieldErrors.authorName && (
              <p className="font-flux text-[13px] text-[#D92D20]">
                {fieldErrors.authorName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
              Status (Opsional)
            </label>
            <input
              type="text"
              placeholder="Mahasiswi"
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
              Sumber
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            >
              {SOURCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
              Rating
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Bintang
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
            Komentar (Opsional)
          </label>
          <textarea
            rows={3}
            placeholder="Kosongkan jika hanya rating tanpa ulasan tertulis..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={`w-full rounded-[12px] px-[14px] py-3 font-flux text-[15px] text-[#1A1A1A] focus:outline-none ${
              fieldErrors.content
                ? "bg-[#FEF3F2] border border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
            }`}
          />
          <p className="font-flux text-[13px] text-[#6B6A66]">
            Jika kosong, kartu menampilkan &ldquo;Tanpa ulasan tertulis&rdquo;.
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-[174px] h-[46px] rounded-full bg-[#E07A1F] hover:bg-[#cc6b16] font-afacad font-medium text-[17px] text-white transition cursor-pointer disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : editId ? "Update Ulasan" : "Simpan Ulasan"}
          </button>
        </div>
      </form>

      {/* Daftar Ulasan */}
      <section className="rounded-[20px] bg-white p-5 sm:p-6 space-y-3">
        <h2 className="font-afacad font-bold text-[22px] text-[#1A1A1A]">
          Daftar Ulasan ({items.length})
        </h2>

        {items.length === 0 ? (
          <p className="py-6 text-center font-flux text-[15px] text-[#6B6A66]">
            Belum ada ulasan. Tambahkan ulasan pertama melalui form di atas.
          </p>
        ) : (
        <div className="divide-y divide-[#E2E2E0]">
          {items.map((item) => {
            const initial = (item.authorName.trim()[0] || "U").toUpperCase();
            const stars = "★".repeat(Math.max(1, Math.min(5, item.rating)));
            const hasComment = item.content.trim().length > 0;

            return (
              <div
                key={item.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div className="size-[44px] rounded-full bg-[#E07A1F] text-white font-afacad font-semibold text-[16px] flex items-center justify-center shrink-0">
                    {initial}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <p className="font-flux text-[16px]">
                      <span className="font-semibold text-[#1A1A1A]">
                        {item.authorName}
                      </span>
                      {item.authorRole.trim() && (
                        <span className="text-[#6B6A66]">
                          {" "}
                          — {item.authorRole}
                        </span>
                      )}
                    </p>
                    <p className="font-flux text-[14px] text-[#6B6A66]">
                      {item.source || "Ulasan Google"}
                    </p>
                    <p className="font-afacad text-[18px] leading-none text-[#E07A1F]">
                      {stars}
                    </p>
                    {hasComment && (
                      <p className="font-flux text-[16px] leading-[22px] text-[#555555]">
                        &ldquo;{item.content}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap lg:flex-col lg:items-end justify-between gap-2.5 shrink-0">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full font-flux font-semibold text-[14px] ${
                      item.isPublished
                        ? "bg-[#E6F4EA] text-[#15803D]"
                        : "bg-[#EDEDEB] text-[#6B6A66]"
                    }`}
                  >
                    {item.isPublished ? "Tampil" : "Disembunyikan"}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={togglingId === item.id}
                      onClick={async () => {
                        setTogglingId(item.id);
                        try {
                          const res = await toggleTestimonialPublish(
                            item.id,
                            item.isPublished
                          );
                          if (res.error) {
                            setToast({
                              type: "error",
                              title: "Gagal mengubah status ulasan",
                              message: res.error,
                            });
                            return;
                          }
                          setToast({
                            type: "success",
                            title: "Status ulasan diperbarui",
                            message: item.isPublished
                              ? "Ulasan disembunyikan dari web."
                              : "Ulasan ditampilkan di web.",
                          });
                          router.refresh();
                        } catch {
                          setToast({
                            type: "error",
                            title: "Gagal mengubah status ulasan",
                            message: "Terjadi kesalahan koneksi.",
                          });
                        } finally {
                          setTogglingId(null);
                        }
                      }}
                      className="h-[36px] px-3 rounded-[10px] border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-flux text-[14px] text-[#1A1A1A] transition cursor-pointer disabled:opacity-50"
                    >
                      {togglingId === item.id
                        ? "Memproses..."
                        : item.isPublished
                        ? "Sembunyikan"
                        : "Tampilkan"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="h-[36px] px-3 rounded-[10px] border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-flux text-[14px] text-[#1A1A1A] transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="h-[36px] px-3 rounded-[10px] border border-[#E2E2E0] bg-white hover:bg-[#FEF3F2] font-flux text-[14px] text-[#D92D20] transition cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
}
