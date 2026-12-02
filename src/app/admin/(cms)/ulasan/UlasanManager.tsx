"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import {
  saveTestimonial,
  toggleTestimonialPublish,
  deleteTestimonial,
} from "./actions";

export interface TestimonialItem {
  id: number;
  authorName: string;
  authorRole: string;
  rating: number;
  content: string;
  isPublished: boolean;
}

export default function UlasanManager({ items }: { items: TestimonialItem[] }) {
  const router = useRouter();
  const [editId, setEditId] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function startEdit(item: TestimonialItem) {
    setEditId(item.id);
    setAuthorName(item.authorName);
    setAuthorRole(item.authorRole);
    setRating(item.rating);
    setContent(item.content);
    setError("");
  }

  function resetForm() {
    setEditId(null);
    setAuthorName("");
    setAuthorRole("");
    setRating(5);
    setContent("");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await saveTestimonial(editId, {
      authorName,
      authorRole,
      rating,
      content,
      isPublished: true,
    });

    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }

    resetForm();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Form Tambah / Edit Ulasan */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-white p-6 border border-stone-200 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#22302B]">
            {editId ? "Edit Ulasan" : "Tambah Ulasan Baru"}
          </h2>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
            >
              Batal Edit
            </button>
          )}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Nama / Inisial (mis: Rina)"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
          <input
            type="text"
            required
            placeholder="Status (mis: Mahasiswi)"
            value={authorRole}
            onChange={(e) => setAuthorRole(e.target.value)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 bg-white"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} Bintang
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={3}
          required
          placeholder="Tulis komentar singkat pengalaman tinggal di Griya SI..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
        />

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#5E7A5D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4c654b] disabled:opacity-60 cursor-pointer"
        >
          {saving ? "Menyimpan..." : editId ? "Update Ulasan" : "Simpan Ulasan"}
        </button>
      </form>

      {/* Daftar Ulasan */}
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`rounded-xl bg-white p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              item.isPublished ? "border-stone-200" : "border-stone-200 opacity-60"
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-[#22302B]">
                  {item.authorName} — {item.authorRole}
                </span>
                <span className="inline-flex items-center gap-0.5 text-amber-500 text-xs">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </span>
                {!item.isPublished && (
                  <span className="text-[11px] bg-stone-200 text-stone-600 px-2 py-0.5 rounded-full">
                    Disembunyikan
                  </span>
                )}
              </div>
              <p className="text-sm text-stone-600">&ldquo;{item.content}&rdquo;</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                title={item.isPublished ? "Sembunyikan" : "Tampilkan"}
                onClick={async () => {
                  await toggleTestimonialPublish(item.id, item.isPublished);
                  router.refresh();
                }}
                className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                {item.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm("Hapus ulasan ini?")) return;
                  await deleteTestimonial(item.id);
                  router.refresh();
                }}
                className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}