"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateSiteProfile } from "./actions";
import ImageUploadField from "@/components/admin/ImageUploadField";
import ToastNotification, {
  type ToastState,
} from "@/components/admin/ToastNotification";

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
  aboutGallery: [string, string, string];
  highlights: HighlightItem[];
}

const ICON_OPTIONS = [
  { value: "Clock", label: "Jam (Akses 24 jam)" },
  { value: "Zap", label: "Listrik / Petir" },
  { value: "Users", label: "Penghuni / Pasutri" },
  { value: "MapPin", label: "Lokasi Strategis (Pin)" },
  { value: "ShieldCheck", label: "Keamanan (Perisai)" },
  { value: "Home", label: "Hunian / Masjid (Rumah)" },
  { value: "CalendarClock", label: "Sewa Fleksibel (Kalender)" },
  { value: "Sparkles", label: "Bersih & Nyaman" },
];

export default function BerandaForm({
  initialData,
}: {
  initialData: ProfileFormData;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProfileFormData>(initialData);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify(initialData)
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const isDirty = JSON.stringify(form) !== savedSnapshot;

  function updateHighlight(
    index: number,
    field: keyof HighlightItem,
    val: string
  ) {
    const updated = form.highlights.map((item, i) =>
      i === index ? { ...item, [field]: val } : item
    );
    setForm({ ...form, highlights: updated });
  }

  function updateAboutGallery(index: number, url: string) {
    const updated = [...form.aboutGallery] as [string, string, string];
    updated[index] = url;
    setForm({ ...form, aboutGallery: updated });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await updateSiteProfile(form);
      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menyimpan data",
          message: res.error,
        });
      } else {
        setSavedSnapshot(JSON.stringify(form));
        setToast({
          type: "success",
          title: "Perubahan berhasil disimpan",
          message: "Web profil sudah diperbarui.",
        });
        router.refresh();
      }
    } catch {
      setToast({
        type: "error",
        title: "Gagal menyimpan data",
        message: "Terjadi kesalahan koneksi saat menyimpan perubahan.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      {/* Header Halaman */}
      <div className="space-y-2">
        <h1 className="font-afacad font-bold text-[28px] sm:text-[36px] leading-[1.2] text-[#1A1A1A]">
          Beranda &amp; Tentang Kami
        </h1>
        <p className="font-flux text-[15px] sm:text-[17px] leading-[24px] text-[#6B6A66]">
          Atur foto utama, teks sambutan, profil kost, dan poin keunggulan.
        </p>
        {isDirty && (
          <div className="rounded-[12px] bg-[#FEF7EC] border border-[#F7C873] px-4 py-2.5 font-flux text-[14px] text-[#9A5B13]">
            Ada perubahan yang belum disimpan — tekan <strong>Simpan Perubahan</strong> di bagian bawah halaman agar tampil di landing page.
          </div>
        )}
      </div>

      {/* Kartu 1: Bagian Beranda (Hero) */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-5">
        <div className="flex items-center gap-3">
          <img
            src="/figma/cms-badge-hero.svg"
            alt=""
            className="size-[38px] shrink-0"
          />
          <h2 className="font-afacad font-bold text-[20px] sm:text-[22px] text-[#1A1A1A]">
            1. Bagian Beranda (Hero)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[18px]">
          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Nama Brand Kost
            </label>
            <input
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Teks Tombol Utama (CTA)
            </label>
            <input
              type="text"
              required
              value={form.heroCtaText}
              onChange={(e) =>
                setForm({ ...form, heroCtaText: e.target.value })
              }
              className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Headline Utama
          </label>
          <input
            type="text"
            required
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Subheadline / Deskripsi Singkat
          </label>
          <textarea
            rows={3}
            required
            value={form.heroSubtitle}
            onChange={(e) =>
              setForm({ ...form, heroSubtitle: e.target.value })
            }
            className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-3 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
          <ImageUploadField
            compact
            borderPreset="hero-arch"
            label="Foto Utama Beranda (Hero)"
            value={form.heroImageUrl}
            onChange={(url) => setForm({ ...form, heroImageUrl: url })}
          />

          <ImageUploadField
            compact
            borderPreset="hero-kitchen"
            label="Foto Dapur Utama (Hero)"
            value={form.aboutImageUrl}
            onChange={(url) => setForm({ ...form, aboutImageUrl: url })}
          />
        </div>
      </section>

      {/* Kartu 2: Bagian Tentang Kami */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-5">
        <div className="flex items-center gap-3">
          <img
            src="/figma/cms-badge-tentang.svg"
            alt=""
            className="size-[38px] shrink-0"
          />
          <h2 className="font-afacad font-bold text-[20px] sm:text-[22px] text-[#1A1A1A]">
            2. Bagian Tentang Kami
          </h2>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Judul Tentang Kami
          </label>
          <input
            type="text"
            required
            value={form.aboutTitle}
            onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
            className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Deskripsi Profil Kost
          </label>
          <textarea
            rows={3}
            required
            value={form.aboutDescription}
            onChange={(e) =>
              setForm({ ...form, aboutDescription: e.target.value })
            }
            className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-3 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>

        <div className="space-y-2.5">
          <p className="font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Foto Bagian Tentang Kami (3 Foto)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
            <ImageUploadField
              compact
              borderPreset="about-card"
              label="Foto 1 (Suasana Kamar)"
              value={form.aboutGallery[0]}
              onChange={(url) => updateAboutGallery(0, url)}
            />
            <ImageUploadField
              compact
              borderPreset="about-card"
              label="Foto 2 (Kamar Mandi)"
              value={form.aboutGallery[1]}
              onChange={(url) => updateAboutGallery(1, url)}
            />
            <ImageUploadField
              compact
              borderPreset="about-card"
              label="Foto 3 (Dapur / Area Umum)"
              value={form.aboutGallery[2]}
              onChange={(url) => updateAboutGallery(2, url)}
            />
          </div>
        </div>
      </section>

      {/* Kartu 3: Poin Keunggulan (3–4 Item) */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-5">
        <div className="flex items-center gap-3">
          <img
            src="/figma/cms-badge-bintang.svg"
            alt=""
            className="size-[38px] shrink-0"
          />
          <h2 className="font-afacad font-bold text-[20px] sm:text-[22px] text-[#1A1A1A]">
            3. Poin Keunggulan (3–4 Item)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {form.highlights.map((item, idx) => (
            <div
              key={idx}
              className="rounded-[16px] bg-[#F7F7F5] border border-[#E6E6E2] p-[19px] space-y-3"
            >
              <p className="font-flux font-bold text-[16px] text-[#1A1A1A]">
                Keunggulan #{idx + 1}
              </p>

              <div className="space-y-1">
                <label className="block font-flux text-[14px] text-[#555555]">
                  Ikon
                </label>
                <select
                  value={item.icon}
                  onChange={(e) => updateHighlight(idx, "icon", e.target.value)}
                  className="w-full h-[46px] rounded-[12px] bg-white border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-flux text-[14px] text-[#555555]">
                  Judul
                </label>
                <input
                  type="text"
                  required
                  value={item.title}
                  onChange={(e) =>
                    updateHighlight(idx, "title", e.target.value)
                  }
                  className="w-full h-[46px] rounded-[12px] bg-white border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-flux text-[14px] text-[#555555]">
                  Deskripsi singkat
                </label>
                <input
                  type="text"
                  required
                  value={item.description}
                  onChange={(e) =>
                    updateHighlight(idx, "description", e.target.value)
                  }
                  className="w-full h-[46px] rounded-[12px] bg-white border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tombol Simpan Bawah (Full width di Mobile, Kanan di Desktop) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 pt-1">
        {isDirty && (
          <p className="font-flux text-[14px] text-[#9A5B13]">
            Perubahan belum disimpan ke landing page.
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto h-[46px] px-[24px] rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white transition cursor-pointer disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}
