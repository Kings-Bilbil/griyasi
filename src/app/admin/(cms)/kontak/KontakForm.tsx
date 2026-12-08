"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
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

interface LandmarkItem {
  key: string;
  name: string;
  distance: string;
}

function parseLandmarkRows(raw: string): LandmarkItem[] {
  const lines = raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return [{ key: "lm-0", name: "", distance: "" }];
  }
  return lines.map((line, idx) => {
    if (line.includes("|")) {
      const [name, ...rest] = line.split("|");
      return {
        key: `lm-${idx}`,
        name: name.trim(),
        distance: rest.join("|").trim(),
      };
    }
    return { key: `lm-${idx}`, name: line, distance: "" };
  });
}

function serializeLandmarkRows(rows: LandmarkItem[]): string {
  return rows
    .filter((r) => r.name.trim().length > 0)
    .map((r) =>
      r.distance.trim() ? `${r.name.trim()} | ${r.distance.trim()}` : r.name.trim()
    )
    .join("\n");
}

function isValidHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" && parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

function createSettingsSnapshot(
  data: SettingsFormData,
  landmarkRows: LandmarkItem[]
): string {
  return JSON.stringify({
    whatsappNumber: data.whatsappNumber,
    waGeneralMessage: data.waGeneralMessage,
    waRoomTemplate: data.waRoomTemplate,
    footerDescription: data.footerDescription,
    addressText: data.addressText,
    googleMapsUrl: data.googleMapsUrl,
    surveyHours: data.surveyHours,
    instagramUrl: data.instagramUrl,
    copyrightText: data.copyrightText,
    landmarks: landmarkRows.map(({ name, distance }) => ({ name, distance })),
  });
}

export default function KontakForm({
  initialData,
}: {
  initialData: SettingsFormData;
}) {
  const router = useRouter();
  const [form, setForm] = useState<SettingsFormData>(initialData);
  const [landmarks, setLandmarks] = useState<LandmarkItem[]>(() =>
    parseLandmarkRows(initialData.addressLandmark)
  );
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    createSettingsSnapshot(
      initialData,
      parseLandmarkRows(initialData.addressLandmark)
    )
  );
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastState | null>(null);

  const currentSnapshot = createSettingsSnapshot(form, landmarks);
  const isDirty = currentSnapshot !== savedSnapshot;

  function addLandmarkRow() {
    setLandmarks((prev) => [
      ...prev,
      { key: `lm-new-${Date.now()}-${prev.length}`, name: "", distance: "" },
    ]);
  }

  function updateLandmarkRow(
    index: number,
    field: "name" | "distance",
    val: string
  ) {
    setLandmarks((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row))
    );
  }

  function removeLandmarkRow(index: number) {
    setLandmarks((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const errors: Record<string, string> = {};
    if (!/^62[0-9]{8,13}$/.test(form.whatsappNumber.trim())) {
      errors.whatsappNumber =
        "Nomor tidak valid. Awali dengan 62, tanpa spasi atau tanda hubung.";
    }
    if (!isValidHttpsUrl(form.googleMapsUrl)) {
      errors.googleMapsUrl = "Link harus diawali https://";
    }
    if (
      form.instagramUrl.trim() !== "" &&
      !isValidHttpsUrl(form.instagramUrl)
    ) {
      errors.instagramUrl = "Link Instagram harus berupa URL https:// yang valid.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setToast({
        type: "error",
        title: "Gagal menyimpan data",
        message: `Periksa kembali ${Object.keys(errors).length} isian yang ditandai merah.`,
      });
      return;
    }

    setFieldErrors({});
    setSaving(true);

    const payload: SettingsFormData = {
      ...form,
      addressLandmark: serializeLandmarkRows(landmarks),
    };

    try {
      const res = await updateSiteSettings(payload);

      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menyimpan data",
          message: res.error,
        });
        return;
      }

      setSavedSnapshot(currentSnapshot);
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

      {/* Header Halaman + Tombol Simpan Atas */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-afacad font-bold text-[28px] sm:text-[34px] leading-[1.2] text-[#1A1A1A]">
              Pengaturan Kontak &amp; Footer
            </h1>
            <p className="font-flux text-[15px] sm:text-[17px] leading-[24px] text-[#6B6A66]">
              Atur nomor WhatsApp, template pesan otomatis, alamat lengkap, patokan, Google Maps, dan jam survei.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto h-[44px] px-[24px] rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white transition cursor-pointer disabled:opacity-60 shrink-0"
          >
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>

        {isDirty && (
          <div
            role="status"
            className="rounded-[12px] bg-[#FEF7EC] border border-[#F7C873] px-4 py-2.5 font-flux text-[14px] text-[#9A5B13]"
          >
            Ada perubahan yang belum disimpan — tekan{" "}
            <strong>Simpan Pengaturan</strong> di pojok kanan atas agar tampil di landing page.
          </div>
        )}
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
              onChange={(e) => {
                setForm({ ...form, whatsappNumber: e.target.value });
                if (fieldErrors.whatsappNumber) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.whatsappNumber;
                    return next;
                  });
                }
              }}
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
            Dipakai di tombol Navbar, Hero, dan Footer.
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
            placeholder="Masukkan deskripsi singkat untuk footer"
            className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-2.5 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Alamat Lengkap
          </label>
          <textarea
            rows={3}
            required
            value={form.addressText}
            onChange={(e) => setForm({ ...form, addressText: e.target.value })}
            placeholder="Masukkan alamat lengkap"
            className="w-full rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] py-2.5 font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
          />
        </div>

        {/* Tempat Terdekat (tampil di footer) */}
        <div className="space-y-3">
          <p className="font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Tempat Terdekat (tampil di footer)
          </p>

          <div className="space-y-3">
            {landmarks.map((row, idx) => (
              <div
                key={row.key}
                className="grid grid-cols-1 sm:grid-cols-[1fr_140px_40px] gap-2.5 items-end"
              >
                <div className="space-y-1">
                  <label className="block font-flux text-[14px] text-[#555555]">
                    Nama tempat
                  </label>
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) =>
                      updateLandmarkRow(idx, "name", e.target.value)
                    }
                    placeholder="Mis. Universitas Terbuka Pontianak"
                    className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-flux text-[14px] text-[#555555]">
                    Jarak
                  </label>
                  <input
                    type="text"
                    value={row.distance}
                    onChange={(e) =>
                      updateLandmarkRow(idx, "distance", e.target.value)
                    }
                    placeholder="293 m"
                    className="w-full h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[15px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeLandmarkRow(idx)}
                  aria-label={`Hapus tempat ${row.name || idx + 1}`}
                  className="h-[46px] w-full sm:w-[40px] rounded-[12px] border border-[#FDA29B] bg-[#FEF3F2] hover:bg-[#FEE4E2] text-[#D92D20] flex items-center justify-center transition cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addLandmarkRow}
            className="h-[42px] px-4 rounded-[12px] border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-flux font-semibold text-[15px] text-[#1A1A1A] inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Tambah tempat</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Link Google Maps
          </label>
          <input
            type="text"
            required
            value={form.googleMapsUrl}
            onChange={(e) => {
              setForm({ ...form, googleMapsUrl: e.target.value });
              if (fieldErrors.googleMapsUrl) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.googleMapsUrl;
                  return next;
                });
              }
            }}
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
            onChange={(e) => {
              setForm({ ...form, instagramUrl: e.target.value });
              if (fieldErrors.instagramUrl) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.instagramUrl;
                  return next;
                });
              }
            }}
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
    </form>
  );
}
