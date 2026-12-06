"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateSiteSettings } from "./actions";
import ToastNotification, {
  type ToastState,
} from "@/components/admin/ToastNotification";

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

function isValidHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" && parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export default function KontakForm({
  initialData,
}: {
  initialData: SettingsFormData;
}) {
  const router = useRouter();
  const [form, setForm] = useState<SettingsFormData>(initialData);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastState | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const errors: Record<string, string> = {};
    const digitsOnly = form.whatsappNumber.replace(/\D/g, "");
    if (
      !/^[0-9+\-\s]{9,20}$/.test(form.whatsappNumber.trim()) ||
      digitsOnly.length < 9 ||
      digitsOnly.length > 15
    ) {
      errors.whatsappNumber =
        "Nomor tidak valid (9–15 digit). Awali dengan 62 atau 08.";
    }
    if (!isValidHttpsUrl(form.googleMapsUrl)) {
      errors.googleMapsUrl = "Link Google Maps harus berupa URL https:// yang valid.";
    }
    if (
      form.instagramUrl.trim() !== "" &&
      !isValidHttpsUrl(form.instagramUrl)
    ) {
      errors.instagramUrl = "Link Instagram harus berupa URL https:// yang valid.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSaving(true);

    try {
      const res = await updateSiteSettings(form);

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
        message: "Pengaturan kontak & footer sudah diperbarui.",
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menyimpan data",
        message: "Terjadi kesalahan koneksi saat menyimpan pengaturan.",
      });
    } finally {
      setSaving(false);
    }
  }

  const errorCount = Object.keys(fieldErrors).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      {/* Header Halaman */}
      <div className="space-y-1">
        <h1 className="font-afacad font-bold text-[28px] sm:text-[34px] leading-[1.2] text-[#1A1A1A]">
          Pengaturan Kontak &amp; Footer
        </h1>
        <p className="font-flux text-[15px] sm:text-[17px] leading-[24px] text-[#6B6A66]">
          Atur nomor WhatsApp, template pesan otomatis, alamat lengkap, patokan, Google Maps, dan jam survei.
        </p>
      </div>

      {/* Banner Error Validasi */}
      {errorCount > 0 && (
        <div className="rounded-[14px] bg-[#FEF3F2] border border-[#FDA29B] px-[18px] py-[14px] flex items-center gap-3">
          <span className="size-[22px] rounded-full border-[1.7px] border-[#B42318] text-[#B42318] font-flux font-bold text-[14px] flex items-center justify-center shrink-0">
            !
          </span>
          <p className="font-flux font-bold text-[15px] text-[#B42318]">
            Periksa kembali {errorCount} isian yang ditandai merah sebelum menyimpan.
          </p>
        </div>
      )}

      {/* Bagian 1: WhatsApp & Pesan Otomatis */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-5">
        <div className="flex items-center gap-3">
          <div className="size-[38px] rounded-[11px] bg-[#FEF0E7] flex items-center justify-center shrink-0">
            <img
              src="/figma/cms-wa-group2.svg"
              alt=""
              className="size-[22px]"
            />
          </div>
          <h2 className="font-flux font-bold text-[20px] sm:text-[22px] text-[#1A1A1A]">
            1. WhatsApp &amp; Pesan Otomatis
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[18px]">
          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Nomor WhatsApp Tujuan
            </label>
            <input
              type="text"
              required
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              placeholder="6281345988234"
              className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none ${
                fieldErrors.whatsappNumber
                  ? "bg-[#FEF3F2] border border-[#D92D20]"
                  : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
              }`}
            />
            {fieldErrors.whatsappNumber && (
              <p className="font-flux text-[14px] text-[#B42318]">
                {fieldErrors.whatsappNumber}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Jam Layanan Survei Kamar
            </label>
            <input
              type="text"
              required
              value={form.surveyHours}
              onChange={(e) =>
                setForm({ ...form, surveyHours: e.target.value })
              }
              className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Pesan Otomatis Umum
          </label>
          <textarea
            rows={2}
            required
            value={form.waGeneralMessage}
            onChange={(e) =>
              setForm({ ...form, waGeneralMessage: e.target.value })
            }
            className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-2.5 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
          <p className="font-flux text-[14px] text-[#555555]">
            Dipakai di tombol Kontak Footer dan Floating WhatsApp.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Template Pesan Minat Kamar
          </label>
          <textarea
            rows={2}
            required
            value={form.waRoomTemplate}
            onChange={(e) =>
              setForm({ ...form, waRoomTemplate: e.target.value })
            }
            className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-2.5 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
          <p className="font-flux text-[14px] text-[#555555]">
            Gunakan [Nama Kamar] agar otomatis diganti sesuai tipe kamar.
          </p>
        </div>
      </section>

      {/* Bagian 2: Alamat, Lokasi & Footer */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-5">
        <div className="flex items-center gap-3">
          <div className="size-[38px] rounded-[11px] bg-[#FEF0E7] flex items-center justify-center shrink-0">
            <img
              src="/figma/cms-location.svg"
              alt=""
              className="size-[22px]"
            />
          </div>
          <h2 className="font-flux font-bold text-[20px] sm:text-[22px] text-[#1A1A1A]">
            2. Alamat, Lokasi &amp; Footer
          </h2>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Deskripsi Singkat Footer
          </label>
          <textarea
            rows={2}
            required
            value={form.footerDescription}
            onChange={(e) =>
              setForm({ ...form, footerDescription: e.target.value })
            }
            className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-2.5 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[18px]">
          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Alamat Lengkap
            </label>
            <textarea
              rows={3}
              required
              value={form.addressText}
              onChange={(e) =>
                setForm({ ...form, addressText: e.target.value })
              }
              className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-2.5 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Patokan Jalan / Landmark
            </label>
            <textarea
              rows={3}
              required
              value={form.addressLandmark}
              onChange={(e) =>
                setForm({ ...form, addressLandmark: e.target.value })
              }
              placeholder={"Universitas Terbuka | 293 m\nRS Bhayangkara | ± 850 m"}
              className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-2.5 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            />
            <p className="font-flux text-[13px] text-[#555555]">
              Pisahkan nama tempat &amp; jarak dengan &quot;|&quot; di setiap baris.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Link Google Maps
          </label>
          <input
            type="text"
            required
            value={form.googleMapsUrl}
            onChange={(e) =>
              setForm({ ...form, googleMapsUrl: e.target.value })
            }
            className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none ${
              fieldErrors.googleMapsUrl
                ? "bg-[#FEF3F2] border border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
            }`}
          />
          {fieldErrors.googleMapsUrl && (
            <p className="font-flux text-[14px] text-[#B42318]">
              {fieldErrors.googleMapsUrl}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Link Instagram (Opsional)
          </label>
          <input
            type="text"
            value={form.instagramUrl}
            onChange={(e) =>
              setForm({ ...form, instagramUrl: e.target.value })
            }
            className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none ${
              fieldErrors.instagramUrl
                ? "bg-[#FEF3F2] border border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
            }`}
          />
          {fieldErrors.instagramUrl && (
            <p className="font-flux text-[14px] text-[#B42318]">
              {fieldErrors.instagramUrl}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Teks Hak Cipta
          </label>
          <input
            type="text"
            required
            value={form.copyrightText}
            onChange={(e) =>
              setForm({ ...form, copyrightText: e.target.value })
            }
            className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>
      </section>

      {/* Tombol Simpan Bawah */}
      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto h-[46px] px-[24px] rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white transition cursor-pointer disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>
    </form>
  );
}
