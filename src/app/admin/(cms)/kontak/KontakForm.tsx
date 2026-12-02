"use client";

import { useState } from "react";
import { updateSiteSettings } from "./actions";

export interface SettingsFormData {
  whatsappNumber: string;
  waGeneralMessage: string;
  waRoomTemplate: string;
  footerDescription: string;
  addressText: string;
  addressLandmark: string;
  googleMapsUrl: string;
  surveyHours: string;
  instagramUrl: string;
  copyrightText: string;
}

export default function KontakForm({
  initialData,
}: {
  initialData: SettingsFormData;
}) {
  const [form, setForm] = useState<SettingsFormData>(initialData);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    const res = await updateSiteSettings(form);
    if (res.error) {
      setStatus({ type: "err", msg: res.error });
    } else {
      setStatus({ type: "ok", msg: "Pengaturan kontak & footer berhasil disimpan!" });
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

      {/* Bagian 1: WhatsApp & Pesan Otomatis */}
      <section className="rounded-xl bg-white p-6 border border-stone-200 space-y-4">
        <h2 className="text-lg font-semibold text-[#22302B]">1. WhatsApp & Pesan Otomatis</h2>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Nomor WhatsApp Tujuan (Format 628...)
          </label>
          <input
            type="text"
            required
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            placeholder="6281345988234"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Pesan Otomatis Umum (Tombol Navbar, Hero & Footer)
          </label>
          <textarea
            rows={2}
            required
            value={form.waGeneralMessage}
            onChange={(e) => setForm({ ...form, waGeneralMessage: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Template Pesan Minat Kamar
          </label>
          <textarea
            rows={2}
            required
            value={form.waRoomTemplate}
            onChange={(e) => setForm({ ...form, waRoomTemplate: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
          <p className="text-xs text-stone-500 mt-1">
            Gunakan kata <code>[Nama Kamar]</code> agar otomatis diganti sesuai tipe kamar yang diklik pengunjung.
          </p>
        </div>
      </section>

      {/* Bagian 2: Alamat, Google Maps & Footer */}
      <section className="rounded-xl bg-white p-6 border border-stone-200 space-y-4">
        <h2 className="text-lg font-semibold text-[#22302B]">2. Alamat, Lokasi & Footer</h2>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Deskripsi Singkat Footer</label>
          <textarea
            rows={2}
            required
            value={form.footerDescription}
            onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Alamat Lengkap</label>
          <textarea
            rows={2}
            required
            value={form.addressText}
            onChange={(e) => setForm({ ...form, addressText: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Patokan Jalan</label>
            <input
              type="text"
              required
              value={form.addressLandmark}
              onChange={(e) => setForm({ ...form, addressLandmark: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Jam Layanan Survei Kamar</label>
            <input
              type="text"
              required
              value={form.surveyHours}
              onChange={(e) => setForm({ ...form, surveyHours: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Link Google Maps (https://...)</label>
            <input
              type="url"
              required
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Link Instagram (Opsional)</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Teks Hak Cipta (Copyright)</label>
          <input
            type="text"
            required
            value={form.copyrightText}
            onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-[#5E7A5D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4c654b] disabled:opacity-60 cursor-pointer"
      >
        {saving ? "Menyimpan..." : "Simpan Pengaturan"}
      </button>
    </form>
  );
}