"use client";

import { useState } from "react";
import { saveRoom } from "./actions";
import MultiImageUploader, {
  type RoomImageItem,
} from "@/components/admin/MultiImageUploader";

export interface FacilityOption {
  id: number;
  name: string;
  iconKey: string;
  scope: "KAMAR" | "BERSAMA";
}

export interface RoomData {
  id: number;
  name: string;
  roomSize: string;
  priceMonthly: number;
  priceDaily: number | null;
  priceYearly: number | null;
  rentalTerms: string;
  description: string;
  isActive: boolean;
  facilityIds: number[];
  images: RoomImageItem[];
}

export default function RoomForm({
  room,
  roomFacilities,
  onDone,
  onSuccessToast,
  onErrorToast,
}: {
  room: RoomData | null;
  roomFacilities: FacilityOption[];
  onDone: () => void;
  onSuccessToast?: (msg: string) => void;
  onErrorToast?: (msg: string) => void;
}) {
  const [name, setName] = useState(room?.name || "");
  const [roomSize, setRoomSize] = useState(room?.roomSize || "3 x 4 m");
  const [priceMonthly, setPriceMonthly] = useState(
    room?.priceMonthly?.toString() || "700000"
  );
  const [priceDaily, setPriceDaily] = useState(
    room?.priceDaily?.toString() || ""
  );
  const [priceYearly, setPriceYearly] = useState(
    room?.priceYearly?.toString() || ""
  );
  const [facilityIds, setFacilityIds] = useState<number[]>(
    room?.facilityIds || []
  );
  const [images, setImages] = useState<RoomImageItem[]>(room?.images || []);
  const [saving, setSaving] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function clearFieldError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key] && !prev.server) return prev;
      const next = { ...prev };
      delete next[key];
      delete next.server;
      return next;
    });
  }

  function toggleFacility(id: number) {
    setFacilityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (name.trim().length < 2) {
      errors.name = "Nama tipe kamar wajib diisi.";
    }
    if (roomSize.trim().length < 2) {
      errors.roomSize = "Ukuran kamar wajib diisi. Contoh: 3,5 x 4 m";
    }
    const parsedMonthly = Number(priceMonthly);
    if (
      !Number.isInteger(parsedMonthly) ||
      parsedMonthly < 100000 ||
      parsedMonthly > 1000000000
    ) {
      errors.priceMonthly =
        "Masukkan angka 100000 sampai 1000000000. Contoh: 1400000";
    }
    const parsedDaily = priceDaily.trim() !== "" ? Number(priceDaily) : null;
    if (
      parsedDaily !== null &&
      (!Number.isInteger(parsedDaily) ||
        parsedDaily < 10000 ||
        parsedDaily > 1000000000)
    ) {
      errors.priceDaily = "Tarif harian harus bilangan bulat min. 10000.";
    }
    const parsedYearly = priceYearly.trim() !== "" ? Number(priceYearly) : null;
    if (
      parsedYearly !== null &&
      (!Number.isInteger(parsedYearly) ||
        parsedYearly < 10000 ||
        parsedYearly > 1000000000)
    ) {
      errors.priceYearly = "Tarif tahunan harus bilangan bulat min. 10000.";
    }
    if (images.length === 0) {
      errors.images = "Minimal 1 foto kamar wajib diunggah.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      onErrorToast?.(
        `Periksa kembali ${Object.keys(errors).length} isian yang ditandai merah.`
      );
      return;
    }

    setFieldErrors({});
    setSaving(true);

    try {
      const res = await saveRoom(room?.id ?? null, {
        name: name.trim(),
        roomSize: roomSize.trim(),
        priceMonthly: parsedMonthly,
        priceDaily: parsedDaily,
        priceYearly: parsedYearly,
        rentalTerms:
          room?.rentalTerms ||
          "Terima sewa harian (min. 3 hari), bulanan, dan tahunan",
        description: room?.description || "",
        isActive: room?.isActive ?? true,
        facilityIds,
        images,
      });

      if (res.error) {
        setFieldErrors({ server: res.error });
        onErrorToast?.(res.error);
        return;
      }

      onSuccessToast?.(
        room ? `Tipe kamar "${name}" diperbarui.` : `Tipe kamar "${name}" ditambahkan.`
      );
      onDone();
    } catch {
      const message = "Terjadi kesalahan koneksi saat menyimpan kamar.";
      setFieldErrors({
        server: message,
      });
      onErrorToast?.(message);
    } finally {
      setSaving(false);
    }
  }

  const errorCount = Object.keys(fieldErrors).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Header Form */}
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={onDone}
          className="font-flux font-bold text-[15px] text-[#C2410C] hover:underline cursor-pointer"
        >
          ← Kembali ke Daftar Kamar
        </button>
        <h1 className="font-afacad font-bold text-[28px] sm:text-[36px] leading-[1.2] text-[#1A1A1A]">
          {room ? `Edit ${room.name}` : "Tambah Tipe Kamar Baru"}
        </h1>
        <p className="font-flux text-[15px] sm:text-[17px] text-[#6B6A66]">
          Lengkapi informasi kamar, tarif sewa, foto, dan fasilitas di dalam kamar.
        </p>
      </div>

      {/* Banner Peringatan Error Validasi */}
      {errorCount > 0 && (
        <div className="rounded-[14px] bg-[#FEF3F2] border border-[#FDA29B] px-[18px] py-[14px] flex items-center gap-3">
          <span className="size-[22px] rounded-full border-[1.5px] border-[#B42318] text-[#B42318] font-flux font-bold text-[14px] flex items-center justify-center shrink-0">
            !
          </span>
          <p className="font-flux font-bold text-[15px] text-[#B42318]">
            {fieldErrors.server
              ? fieldErrors.server
              : `Periksa kembali ${errorCount} isian yang ditandai merah sebelum menyimpan.`}
          </p>
        </div>
      )}

      {/* Kartu 1: Info Kamar */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-5">
        <h2 className="font-flux font-bold text-[22px] leading-[28px] text-[#1A1A1A]">
          Info Kamar
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[18px]">
          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Nama Tipe Kamar
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError("name");
              }}
              placeholder="Contoh: Kamar AC"
              className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none ${
                fieldErrors.name
                  ? "bg-[#FEF3F2] border border-[#D92D20]"
                  : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
              }`}
            />
            {fieldErrors.name && (
              <p className="font-flux text-[14px] text-[#B42318]">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Ukuran Kamar
            </label>
            <input
              type="text"
              value={roomSize}
              onChange={(e) => {
                setRoomSize(e.target.value);
                clearFieldError("roomSize");
              }}
              placeholder="Contoh: 3,5 x 4 m"
              className={`w-full h-[46px] rounded-[12px] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none ${
                fieldErrors.roomSize
                  ? "bg-[#FEF3F2] border border-[#D92D20]"
                  : "bg-[#FAFAF8] border border-[#E2E2E0] focus:border-[#F26A1B]"
              }`}
            />
            {fieldErrors.roomSize && (
              <p className="font-flux text-[14px] text-[#B42318]">
                {fieldErrors.roomSize}
              </p>
            )}
          </div>
        </div>

        {/* 3 Tarif dengan Prefix Rp */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[18px]">
          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Tarif Harian (min. 3 hari)
            </label>
            <div
              className={`h-[46px] rounded-[12px] pl-[14px] flex items-center ${
                fieldErrors.priceDaily
                  ? "bg-[#FEF3F2] border border-[#D92D20]"
                  : "bg-[#FAFAF8] border border-[#E2E2E0] focus-within:border-[#F26A1B]"
              }`}
            >
              <span className="font-flux text-[16px] text-[#555555]">Rp</span>
              <input
                type="number"
                value={priceDaily}
                onChange={(e) => {
                  setPriceDaily(e.target.value);
                  clearFieldError("priceDaily");
                }}
                placeholder=""
                className="flex-1 min-w-0 h-full bg-transparent pl-2.5 pr-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none"
              />
            </div>
            {fieldErrors.priceDaily ? (
              <p className="font-flux text-[14px] text-[#B42318]">
                {fieldErrors.priceDaily}
              </p>
            ) : (
              <p className="font-flux text-[14px] text-[#555555]">
                Kosongkan jika tidak disewakan harian.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Tarif Bulanan
            </label>
            <div
              className={`h-[46px] rounded-[12px] pl-[14px] flex items-center ${
                fieldErrors.priceMonthly
                  ? "bg-[#FEF3F2] border border-[#D92D20]"
                  : "bg-[#FAFAF8] border border-[#E2E2E0] focus-within:border-[#F26A1B]"
              }`}
            >
              <span className="font-flux text-[16px] text-[#555555]">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={priceMonthly}
                onChange={(e) => {
                  setPriceMonthly(e.target.value);
                  clearFieldError("priceMonthly");
                }}
                placeholder="1400000"
                className="flex-1 min-w-0 h-full bg-transparent pl-2.5 pr-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none"
              />
            </div>
            {fieldErrors.priceMonthly && (
              <p className="font-flux text-[14px] text-[#B42318]">
                {fieldErrors.priceMonthly}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
              Tarif Tahunan
            </label>
            <div
              className={`h-[46px] rounded-[12px] pl-[14px] flex items-center ${
                fieldErrors.priceYearly
                  ? "bg-[#FEF3F2] border border-[#D92D20]"
                  : "bg-[#FAFAF8] border border-[#E2E2E0] focus-within:border-[#F26A1B]"
              }`}
            >
              <span className="font-flux text-[16px] text-[#555555]">Rp</span>
              <input
                type="number"
                value={priceYearly}
                onChange={(e) => {
                  setPriceYearly(e.target.value);
                  clearFieldError("priceYearly");
                }}
                placeholder=""
                className="flex-1 min-w-0 h-full bg-transparent pl-2.5 pr-[14px] font-flux text-[16px] text-[#1A1A1A] focus:outline-none"
              />
            </div>
            {fieldErrors.priceYearly && (
              <p className="font-flux text-[14px] text-[#B42318]">
                {fieldErrors.priceYearly}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Kartu 2: Foto Kamar */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-4">
        <div>
          <h2 className="font-flux font-bold text-[22px] leading-[28px] text-[#1A1A1A]">
            Foto Kamar
          </h2>
          <p className="font-flux text-[15px] text-[#555555] mt-1">
            Klik foto untuk pratinjau Lihat Detail, atau tekan tombol Jadikan Sampul. JPG, PNG, atau WEBP, maks. 4 MB.
          </p>
        </div>

        <MultiImageUploader
          images={images}
          onChange={(next) => {
            setImages(next);
            clearFieldError("images");
          }}
        />

        {fieldErrors.images && (
          <p className="font-flux text-[14px] text-[#B42318]">
            {fieldErrors.images}
          </p>
        )}
      </section>

      {/* Kartu 3: Fasilitas Kamar Ini */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-4">
        <h2 className="font-flux font-bold text-[22px] leading-[28px] text-[#1A1A1A]">
          Fasilitas Kamar Ini
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {roomFacilities.map((fac) => {
            const selected = facilityIds.includes(fac.id);
            return (
              <button
                key={fac.id}
                type="button"
                onClick={() => toggleFacility(fac.id)}
                className="flex items-center gap-[10px] text-left cursor-pointer group"
              >
                <span
                  className={`size-[22px] rounded-[5px] flex items-center justify-center text-[15px] font-flux font-bold shrink-0 transition ${
                    selected
                      ? "bg-[#F26A1B] text-white"
                      : "bg-white border border-[#D0D0CC] group-hover:border-[#F26A1B]"
                  }`}
                >
                  {selected ? "✓" : ""}
                </span>
                <span className="font-flux text-[16px] leading-[22px] text-[#1A1A1A]">
                  {fac.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Aksi Bawah */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onDone}
          className="h-[46px] px-7 rounded-full bg-white border border-[#E2E2E0] hover:bg-[#FAFAF8] font-afacad font-medium text-[17px] text-[#1A1A1A] transition cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="h-[46px] px-8 rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white transition cursor-pointer disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Simpan Kamar"}
        </button>
      </div>
    </form>
  );
}
