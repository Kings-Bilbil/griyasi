"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteRoom, createFacility, deleteFacility } from "./actions";
import RoomForm, { type FacilityOption, type RoomData } from "./RoomForm";
import { formatRupiah } from "@/lib/utils/format";
import DeleteConfirmModal from "@/components/admin/DeleteConfirmModal";
import ToastNotification, {
  type ToastState,
} from "@/components/admin/ToastNotification";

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

  const [activeTab, setActiveTab] = useState<"KAMAR" | "BERSAMA">("KAMAR");
  const [newFacName, setNewFacName] = useState("");
  const [addingFac, setAddingFac] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "room"; id: number; name: string }
    | { kind: "facility"; id: number; name: string }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const roomFacilities = facilities.filter((f) => f.scope === "KAMAR");
  const sharedFacilities = facilities.filter((f) => f.scope === "BERSAMA");
  const visibleFacilities =
    activeTab === "KAMAR" ? roomFacilities : sharedFacilities;

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      if (deleteTarget.kind === "room") {
        const res = await deleteRoom(deleteTarget.id);
        if (res.error) {
          setToast({
            type: "error",
            title: "Gagal menghapus kamar",
            message: res.error,
          });
        } else {
          setToast({
            type: "success",
            title: "Tipe kamar dihapus",
            message: `"${deleteTarget.name}" telah dihapus.`,
          });
        }
      } else {
        const res = await deleteFacility(deleteTarget.id);
        if (res.error) {
          setToast({
            type: "error",
            title: "Gagal menghapus fasilitas",
            message: res.error,
          });
        } else {
          setToast({
            type: "success",
            title: "Fasilitas dihapus",
            message: `"${deleteTarget.name}" telah dihapus.`,
          });
        }
      }
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal memproses permintaan",
        message: "Terjadi kesalahan koneksi saat menghapus data.",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  async function handleAddFacility(e: React.FormEvent) {
    e.preventDefault();
    if (!newFacName.trim()) {
      setToast({
        type: "error",
        title: "Gagal menambah fasilitas",
        message: "Nama fasilitas wajib diisi.",
      });
      return;
    }
    setAddingFac(true);
    try {
      const res = await createFacility(newFacName, "Check", activeTab);

      if (res.error) {
        setToast({
          type: "error",
          title: "Gagal menambah fasilitas",
          message: res.error,
        });
        return;
      }

      setNewFacName("");
      setToast({
        type: "success",
        title: "Fasilitas ditambahkan",
        message: `Fasilitas "${newFacName.trim()}" siap digunakan.`,
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal menambah fasilitas",
        message: "Terjadi kesalahan koneksi saat menambah fasilitas.",
      });
    } finally {
      setAddingFac(false);
    }
  }

  const roomNamesSummary =
    rooms
      .slice(0, 2)
      .map((r) => r.name.replace(/\s*\(.*?\)/g, ""))
      .join(" dan ") || "Belum ada tipe kamar";

  return (
    <>
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      {showCreateForm || editingRoom ? (
        <RoomForm
          room={editingRoom}
          roomFacilities={roomFacilities}
          onSuccessToast={(msg) =>
            setToast({
              type: "success",
              title: "Perubahan berhasil disimpan",
              message: msg,
            })
          }
          onErrorToast={(msg) =>
            setToast({
              type: "error",
              title: "Gagal menyimpan kamar",
              message: msg,
            })
          }
          onDone={() => {
            setShowCreateForm(false);
            setEditingRoom(null);
            router.refresh();
          }}
        />
      ) : (
        <div className="space-y-6">
          <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.kind === "room"
            ? "Hapus tipe kamar?"
            : "Hapus fasilitas?"
        }
        description={
          deleteTarget?.kind === "room"
            ? `"${deleteTarget.name}" akan dihapus dari daftar dan dari web profil. Tindakan ini tidak dapat dibatalkan.`
            : `Fasilitas "${deleteTarget?.name || ""}" akan dihapus dari daftar.`
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-afacad font-bold text-[28px] sm:text-[36px] leading-[1.2] text-[#1A1A1A]">
            Tipe Kamar &amp; Fasilitas
          </h1>
          <p className="font-flux text-[15px] sm:text-[17px] leading-[24px] text-[#6B6A66]">
            Kelola tipe kamar, harga sewa, multi-foto, serta fasilitas kamar &amp; bersama.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm(true)}
          className="inline-flex items-center justify-center h-[44px] px-[22px] rounded-full bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-medium text-[17px] text-white transition cursor-pointer w-full sm:w-auto shrink-0"
        >
          + Tambah Kamar
        </button>
      </div>

      {/* 3 Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[20px] bg-[#F26A1B] text-white p-5 space-y-1">
          <p className="font-flux text-[15px]">Tipe kamar</p>
          <p className="font-afacad font-bold text-[36px] sm:text-[40px] leading-[46px]">
            {rooms.length}
          </p>
          <p className="font-flux text-[14px] text-white/90 truncate">
            {roomNamesSummary}
          </p>
        </div>

        <div className="rounded-[20px] bg-white p-5 space-y-1">
          <p className="font-flux text-[15px] text-[#555555]">Fasilitas kamar</p>
          <p className="font-afacad font-bold text-[36px] sm:text-[40px] leading-[46px] text-[#1A1A1A]">
            {roomFacilities.length}
          </p>
          <p className="font-flux text-[14px] text-[#555555]">item terdaftar</p>
        </div>

        <div className="rounded-[20px] bg-white p-5 space-y-1">
          <p className="font-flux text-[15px] text-[#555555]">
            Fasilitas bersama
          </p>
          <p className="font-afacad font-bold text-[36px] sm:text-[40px] leading-[46px] text-[#1A1A1A]">
            {sharedFacilities.length}
          </p>
          <p className="font-flux text-[14px] text-[#555555]">item terdaftar</p>
        </div>
      </div>

      {/* Daftar Tipe Kamar */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-4">
        <h2 className="font-afacad font-bold text-[21px] text-[#1A1A1A]">
          Daftar Tipe Kamar ({rooms.length})
        </h2>

        {rooms.length === 0 ? (
          <p className="py-6 text-center font-flux text-[15px] text-[#6B6A66]">
            Belum ada tipe kamar. Klik + Tambah Kamar untuk menambahkan.
          </p>
        ) : (
        <div className="divide-y divide-[#E2E2E0]">
          {rooms.map((room) => {
            const cover =
              room.images.find((i) => i.isCover) || room.images[0];
            return (
              <div
                key={room.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-[88px] sm:w-[96px] h-[68px] sm:h-[72px] rounded-[12px] bg-[#D9D9D5] overflow-hidden shrink-0">
                    {cover && (
                      <img
                        src={cover.imageUrl}
                        alt={room.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-afacad font-bold text-[19px] leading-[26px] text-[#1A1A1A] truncate">
                      {room.name}
                    </h3>
                    <p className="font-flux text-[15px] text-[#555555]">
                      Ukuran {room.roomSize} • {room.images.length} foto
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <p className="font-afacad text-[15px] text-[#555555] whitespace-nowrap">
                    <span className="font-bold text-[19px] text-[#F26A1B]">
                      {formatRupiah(room.priceMonthly)}
                    </span>{" "}
                    / bulan
                  </p>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setEditingRoom(room)}
                      className="h-[42px] sm:h-[46px] px-[18px] rounded-[12px] border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-flux font-semibold text-[15px] text-[#1A1A1A] transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          kind: "room",
                          id: room.id,
                          name: room.name,
                        })
                      }
                      className="h-[42px] sm:h-[46px] px-[18px] rounded-[12px] border border-[#E2E2E0] bg-white hover:bg-[#FEF3F2] font-flux font-semibold text-[15px] text-[#C62828] transition cursor-pointer"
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

      {/* Kelola Fasilitas Kamar & Bersama */}
      <section className="rounded-[20px] bg-white p-5 sm:p-[26px] space-y-5">
        <h2 className="font-afacad font-bold text-[21px] text-[#1A1A1A]">
          Kelola Fasilitas Kamar &amp; Bersama
        </h2>

        {/* Tab Pill */}
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("KAMAR")}
            className={`h-[44px] px-[18px] rounded-full font-flux font-semibold text-[16px] transition cursor-pointer ${
              activeTab === "KAMAR"
                ? "bg-[#1A1A1A] text-white"
                : "bg-[#FAFAF8] border border-[#E2E2E0] text-[#1A1A1A] hover:bg-[#F5F5F3]"
            }`}
          >
            Fasilitas Kamar ({roomFacilities.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("BERSAMA")}
            className={`h-[44px] px-[18px] rounded-full font-flux font-semibold text-[16px] transition cursor-pointer ${
              activeTab === "BERSAMA"
                ? "bg-[#1A1A1A] text-white"
                : "bg-[#FAFAF8] border border-[#E2E2E0] text-[#1A1A1A] hover:bg-[#F5F5F3]"
            }`}
          >
            Fasilitas Bersama ({sharedFacilities.length})
          </button>
        </div>

        {/* Form Tambah Fasilitas */}
        <form onSubmit={handleAddFacility} className="space-y-1.5">
          <label className="block font-flux font-semibold text-[15px] text-[#1A1A1A]">
            Nama fasilitas baru ({activeTab === "KAMAR" ? "Kamar" : "Bersama"})
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newFacName}
              onChange={(e) => setNewFacName(e.target.value)}
              placeholder="Nama fasilitas baru"
              className="flex-1 h-[46px] rounded-[12px] bg-[#FAFAF8] border border-[#E2E2E0] px-[14px] font-flux text-[16px] text-[#1A1A1A] focus:border-[#F26A1B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={addingFac}
              className="h-[46px] px-6 rounded-[12px] bg-[#F26A1B] hover:bg-[#e15e12] font-afacad font-semibold text-[16px] text-white transition cursor-pointer disabled:opacity-60"
            >
              {addingFac ? "Menambah..." : "Tambah"}
            </button>
          </div>
        </form>

        {/* Daftar Tag Fasilitas */}
        {visibleFacilities.length === 0 ? (
          <p className="py-3 font-flux text-[15px] text-[#6B6A66]">
            Belum ada fasilitas di kategori ini.
          </p>
        ) : (
        <div className="flex flex-wrap gap-2.5">
          {visibleFacilities.map((fac) => (
            <span
              key={fac.id}
              className="inline-flex items-center gap-2 rounded-full bg-[#FEF0E7] px-4 py-2 font-flux text-[15px] text-[#C2410C]"
            >
              <span>{fac.name}</span>
              <button
                type="button"
                onClick={() =>
                  setDeleteTarget({
                    kind: "facility",
                    id: fac.id,
                    name: fac.name,
                  })
                }
                aria-label={`Hapus ${fac.name}`}
                className="font-bold hover:text-[#9a3412] cursor-pointer leading-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        )}
      </section>
        </div>
      )}
    </>
  );
}
