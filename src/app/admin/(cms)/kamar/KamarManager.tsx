"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { deleteRoom, createFacility, deleteFacility } from "./actions";
import RoomForm, { type FacilityOption, type RoomData } from "./RoomForm";
import { formatRupiah } from "@/lib/utils/format";

export default function KamarManager({
  rooms,
  facilities,
}: {
  rooms: RoomData[];
  facilities: FacilityOption[];
}) {
  const router = useRouter();
  const [editingRoom, setEditingRoom] = useState<RoomData | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // State form kecil untuk tambah Master Fasilitas
  const [newFacName, setNewFacName] = useState("");
  const [newFacScope, setNewFacScope] = useState<"KAMAR" | "BERSAMA">("KAMAR");

  const roomFacilities = facilities.filter((f) => f.scope === "KAMAR");

  async function handleDeleteRoom(id: number, name: string) {
    if (!confirm(`Hapus tipe kamar "${name}" beserta semua fotonya?`)) return;
    await deleteRoom(id);
    router.refresh();
  }

  async function handleAddFacility(e: React.FormEvent) {
    e.preventDefault();
    if (!newFacName.trim()) return;
    await createFacility(newFacName, "Check", newFacScope);
    setNewFacName("");
    router.refresh();
  }

  async function handleDeleteFacility(id: number) {
    if (!confirm("Hapus fasilitas ini?")) return;
    await deleteFacility(id);
    router.refresh();
  }

  // Jika sedang Tambah atau Edit kamar, tampilkan RoomForm
  if (showCreateForm || editingRoom) {
    return (
      <RoomForm
        room={editingRoom}
        roomFacilities={roomFacilities}
        onDone={() => {
          setShowCreateForm(false);
          setEditingRoom(null);
          router.refresh();
        }}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Bagian 1: Daftar Tipe Kamar */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#22302B]">
            Daftar Tipe Kamar ({rooms.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5E7A5D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4c654b] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kamar</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rooms.map((room) => {
            const cover = room.images.find((i) => i.isCover) || room.images[0];
            return (
              <div
                key={room.id}
                className="rounded-xl bg-white border border-stone-200 overflow-hidden flex flex-col"
              >
                {cover && (
                  <img
                    src={cover.imageUrl}
                    alt={room.name}
                    className="w-full h-44 object-cover"
                  />
                )}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#22302B]">{room.name}</h3>
                    <p className="text-xs text-stone-500">
                      Ukuran {room.roomSize} • {room.images.length} foto
                    </p>
                    <p className="mt-1 text-base font-bold text-[#5E7A5D]">
                      {formatRupiah(room.priceMonthly)} / bulan
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setEditingRoom(room)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRoom(room.id, room.name)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bagian 2: Kelola Master Fasilitas (Kamar & Bersama) */}
      <section className="rounded-xl bg-white p-6 border border-stone-200 space-y-4">
        <h2 className="text-lg font-semibold text-[#22302B]">
          Kelola Fasilitas Kamar & Bersama
        </h2>

        <form onSubmit={handleAddFacility} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newFacName}
            onChange={(e) => setNewFacName(e.target.value)}
            placeholder="Tambah fasilitas (mis: Kulkas, CCTV 24 Jam)"
            className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
          <select
            value={newFacScope}
            onChange={(e) => setNewFacScope(e.target.value as "KAMAR" | "BERSAMA")}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 bg-white"
          >
            <option value="KAMAR">Fasilitas Kamar</option>
            <option value="BERSAMA">Fasilitas Bersama</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#22302B] px-4 py-2 text-sm font-medium text-white hover:bg-black cursor-pointer"
          >
            Tambah
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {facilities.map((fac) => (
            <span
              key={fac.id}
              className="inline-flex items-center gap-2 rounded-full bg-stone-100 border border-stone-200 px-3 py-1 text-xs text-stone-700"
            >
              <span>
                {fac.name}{" "}
                <strong className="text-stone-400">
                  ({fac.scope === "KAMAR" ? "Kamar" : "Bersama"})
                </strong>
              </span>
              <button
                type="button"
                onClick={() => handleDeleteFacility(fac.id)}
                className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}