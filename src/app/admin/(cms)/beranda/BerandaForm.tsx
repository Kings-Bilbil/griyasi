"use client";

import { useState } from "react";
import { updateSiteProfile } from "./actions";
import ImageUploadField from "@/components/admin/ImageUploadField";

export interface HighlightItem {
  icon: string;
  title: string;
  description: string;
}

export interface ProfileFormData {
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroCtaText: string;
  aboutTitle: string;
  aboutDescription: string;
  aboutImageUrl: string;
  highlights: HighlightItem[];
}

export default function BerandaForm({
  initialData,
}: {
  initialData: ProfileFormData;
}) {
  const [form, setForm] = useState<ProfileFormData>(initialData);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

    const ICON_OPTIONS = [
    { value: "ShieldCheck", label: "Keamanan (Perisai)" },
    { value: "MapPin", label: "Lokasi Strategis (Pin)" },
    { value: "Home", label: "Hunian / Masjid (Rumah)" },
    { value: "CalendarClock", label: "Sewa Fleksibel (Kalender)" },
    { value: "Wifi", label: "Wi-Fi" },
    { value: "Sparkles", label: "Bersih & Nyaman" },
  ];

  function updateHighlight(index: number, field: keyof HighlightItem, val: string) {
    const updated = form.highlights.map((item, i) =>
      i === index ? { ...item, [field]: val } : item
    );
    setForm({ ...form, highlights: updated });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    const res = await updateSiteProfile(form);
    if (res.error) {
      setStatus({ type: "err", msg: res.error });
    } else {
      setStatus({ type: "ok", msg: "Perubahan berhasil disimpan!" });
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {status && (
        <div
          className={`rounded-lg px-4 py-3 text-sm border ${
            status.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {status.msg}
        </div>
      )}

      {/* Bagian 1: Beranda (Hero) */}
      <section className="rounded-xl bg-white p-6 border border-stone-200 space-y-4">
        <h2 className="text-lg font-semibold text-[#22302B]">1. Bagian Beranda (Hero)</h2>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Nama Brand Kost</label>
          <input
            type="text"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Headline Utama</label>
          <input
            type="text"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Subheadline / Deskripsi Singkat</label>
          <textarea
            rows={3}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Teks Tombol Utama (CTA)</label>
          <input
            type="text"
            value={form.heroCtaText}
            onChange={(e) => setForm({ ...form, heroCtaText: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <ImageUploadField
          label="Foto Utama Beranda (Hero)"
          value={form.heroImageUrl}
          onChange={(url) => setForm({ ...form, heroImageUrl: url })}
        />
      </section>

            {/* Bagian 2: Tentang Kami */}
      <section className="rounded-xl bg-white p-6 border border-stone-200 space-y-4">
        <h2 className="text-lg font-semibold text-[#22302B]">2. Bagian Tentang Kami</h2>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Judul Tentang Kami</label>
          <input
            type="text"
            value={form.aboutTitle}
            onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Deskripsi Profil Kost</label>
          <textarea
            rows={4}
            value={form.aboutDescription}
            onChange={(e) => setForm({ ...form, aboutDescription: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <ImageUploadField
          label="Foto Pendukung Tentang Kami (Opsional)"
          value={form.aboutImageUrl}
          onChange={(url) => setForm({ ...form, aboutImageUrl: url })}
        />
      </section>

      {/* Bagian 3: 4 Poin Keunggulan */}
      <section className="rounded-xl bg-white p-6 border border-stone-200 space-y-4">
        <h2 className="text-lg font-semibold text-[#22302B]">3. Poin Keunggulan (3–4 Item)</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {form.highlights.map((item, idx) => (
            <div key={idx} className="rounded-lg border border-stone-200 p-4 space-y-3 bg-stone-50">
              <p className="text-xs font-semibold text-stone-500">Keunggulan #{idx + 1}</p>

              <select
                value={item.icon}
                onChange={(e) => updateHighlight(idx, "icon", e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Judul singkat (mis: Bebas Banjir)"
                value={item.title}
                onChange={(e) => updateHighlight(idx, "title", e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />

              <textarea
                rows={2}
                placeholder="Deskripsi singkat keunggulan"
                value={item.description}
                onChange={(e) => updateHighlight(idx, "description", e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
          ))}
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-[#5E7A5D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4c654b] disabled:opacity-60 cursor-pointer"
      >
        {saving ? "Menyimpan..." : "Simpan Perubahan"}
      </button>
    </form>
  );
}