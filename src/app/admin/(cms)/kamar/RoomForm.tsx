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
}: {
  room: RoomData | null;
  roomFacilities: FacilityOption[];
  onDone: () => void;
}) {
  const [name, setName] = useState(room?.name || "");
  const [roomSize, setRoomSize] = useState(room?.roomSize || "3 x 4 m");
  const [priceMonthly, setPriceMonthly] = useState(room?.priceMonthly || 700000);
  const [priceDaily, setPriceDaily] = useState(room?.priceDaily?.toString() || "");
  const [priceYearly, setPriceYearly] = useState(room?.priceYearly?.toString() || "");
  const [rentalTerms, setRentalTerms] = useState(
    room?.rentalTerms || "Terima sewa harian (min. 3 hari), bulanan, dan tahunan"
  );
  const [description, setDescription] = useState(room?.description || "");
  const [facilityIds, setFacilityIds] = useState<number[]>(room?.facilityIds || []);
  const [images, setImages] = useState<RoomImageItem[]>(room?.images || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleFacility(id: number) {
    setFacilityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await saveRoom(room?.id ?? null, {
      name,
      roomSize,
      priceMonthly: Number(priceMonthly),
      priceDaily: priceDaily ? Number(priceDaily) : null,
      priceYearly: priceYearly ? Number(priceYearly) : null,
      rentalTerms,
      description,
      isActive: true,
      facilityIds,
      images,
    });

    if (res.error) {
      setError(res.error);
      setSaving(false);
      return;
    }

    onDone();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-white p-6 border border-stone-200 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#22302B]">
          {room ? `Edit: ${room.name}` : "Tambah Tipe Kamar Baru"}
        </h2>
        <button
          type="button"
          onClick={onDone}
          className="text-sm text-stone-500 hover:text-stone-800 cursor-pointer"
        >
          Batal
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Nama Tipe Kamar</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Kamar AC"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Ukuran Kamar</label>
          <input
            type="text"
            required
            value={roomSize}
            onChange={(e) => setRoomSize(e.target.value)}
            placeholder="Contoh: 3 x 4 m"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Harga Bulanan (Rp)*</label>
          <input
            type="number"
            required
            value={priceMonthly}
            onChange={(e) => setPriceMonthly(Number(e.target.value))}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Harga Harian (Opsional)</label>
          <input
            type="number"
            value={priceDaily}
            onChange={(e) => setPriceDaily(e.target.value)}
            placeholder="Kosongkan jika tanya WA"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Harga Tahunan (Opsional)</label>
          <input
            type="number"
            value={priceYearly}
            onChange={(e) => setPriceYearly(e.target.value)}
            placeholder="Kosongkan jika tanya WA"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">Ketentuan Sewa</label>
        <input
          type="text"
          required
          value={rentalTerms}
          onChange={(e) => setRentalTerms(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">Deskripsi Kamar</label>
        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
        />
      </div>

      {/* Pilihan Fasilitas Dalam Kamar */}
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-2">
          Fasilitas di Dalam Kamar
        </label>
        <div className="flex flex-wrap gap-2">
          {roomFacilities.map((fac) => {
            const selected = facilityIds.includes(fac.id);
            return (
              <button
                key={fac.id}
                type="button"
                onClick={() => toggleFacility(fac.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                  selected
                    ? "bg-[#5E7A5D] text-white border-[#5E7A5D]"
                    : "bg-white text-stone-700 border-stone-300 hover:bg-stone-50"
                }`}
              >
                {selected ? "✓ " : "+ "}
                {fac.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Komponen Multi-Foto yang sudah kita buat di Langkah 10B */}
      <MultiImageUploader images={images} onChange={setImages} />

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-[#5E7A5D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4c654b] disabled:opacity-60 cursor-pointer"
      >
        {saving ? "Menyimpan..." : "Simpan Tipe Kamar"}
      </button>
    </form>
  );
}