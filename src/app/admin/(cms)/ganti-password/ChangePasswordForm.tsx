"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle, Eye, EyeOff, KeyRound } from "lucide-react";
import ToastNotification, {
  type ToastState,
} from "@/components/admin/ToastNotification";

function evaluatePasswordStrength(pw: string): {
  level: 0 | 1 | 2 | 3;
  label: string;
  textColor: string;
  barColor: string;
} {
  if (!pw) {
    return {
      level: 0,
      label: "",
      textColor: "text-[#6B6A66]",
      barColor: "bg-[#E2E2E0]",
    };
  }

  const hasMinLen = pw.length >= 8;
  const hasLetter = /[A-Za-z]/.test(pw);
  const hasDigit = /[0-9]/.test(pw);
  const hasUpperAndLower = /[a-z]/.test(pw) && /[A-Z]/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);

  if (
    pw.length >= 12 &&
    hasLetter &&
    hasDigit &&
    (hasUpperAndLower || hasSymbol)
  ) {
    return {
      level: 3,
      label: "Kuat",
      textColor: "text-[#16A34A]",
      barColor: "bg-[#16A34A]",
    };
  }

  if (hasMinLen && hasLetter && hasDigit) {
    return {
      level: 2,
      label: "Cukup kuat",
      textColor: "text-[#B45309]",
      barColor: "bg-[#E07A1F]",
    };
  }

  return {
    level: 1,
    label: "Lemah",
    textColor: "text-[#D92D20]",
    barColor: "bg-[#D92D20]",
  };
}

export default function ChangePasswordForm() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const hasMin8 = newPassword.length >= 8;
  const hasLetterAndNumber =
    /[A-Za-z]/.test(newPassword) && /[0-9]/.test(newPassword);
  const matchesConfirm =
    newPassword.length > 0 && newPassword === confirmPassword;

  const strength = evaluatePasswordStrength(newPassword);

  function handleReset() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFieldErrors({});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!currentPassword) {
      errors.currentPassword = "Password saat ini wajib diisi.";
    }
    if (!hasMin8) {
      errors.newPassword = "Password baru minimal 8 karakter.";
    } else if (newPassword.length > 72) {
      errors.newPassword = "Password baru maksimal 72 karakter.";
    } else if (!hasLetterAndNumber) {
      errors.newPassword = "Password baru wajib mengandung huruf dan angka.";
    } else if (newPassword === currentPassword) {
      errors.newPassword =
        "Password baru tidak boleh sama dengan password saat ini.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Konfirmasi password baru wajib diisi.";
    } else if (!matchesConfirm) {
      errors.confirmPassword = "Konfirmasi password tidak cocok.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setToast({
        type: "error",
        title: "Gagal mengganti password",
        message: "Periksa kembali isian password yang ditandai merah.",
      });
      return;
    }

    setFieldErrors({});
    setSaving(true);

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 401) {
          router.push("/admin/login?reason=session_expired");
          return;
        }
        const errMsg =
          (data as { error?: string }).error || "Gagal menyimpan password baru.";
        const targetField = (data as { field?: string }).field;
        if (targetField) {
          setFieldErrors({ [targetField]: errMsg });
        }
        setToast({
          type: "error",
          title: "Gagal mengganti password",
          message: errMsg,
        });
        return;
      }

      handleReset();
      setToast({
        type: "success",
        title: "Password berhasil diperbarui",
        message: "Sesi lain telah dicabut demi keamanan akun Anda.",
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        title: "Gagal mengganti password",
        message: "Terjadi kesalahan koneksi saat menghubungi server.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      {/* Header Halaman */}
      <div className="space-y-1">
        <h1 className="font-afacad font-bold text-[28px] sm:text-[36px] leading-[1.2] text-[#1A1A1A]">
          Ganti Password
        </h1>
        <p className="font-flux text-[15px] sm:text-[17px] leading-[24px] text-[#6B6A66]">
          Gunakan password yang kuat dan jangan dibagikan ke orang lain.
        </p>
      </div>

      {/* Kartu Ubah Password */}
      <form
        onSubmit={handleSubmit}
        className="max-w-[560px] rounded-[20px] bg-white p-5 sm:p-[28px] space-y-6"
      >
        <div className="flex items-center gap-3">
          <div className="size-[38px] rounded-[11px] bg-[#FEF0E7] flex items-center justify-center shrink-0">
            <KeyRound className="size-[20px] text-[#E07A1F]" />
          </div>
          <h2 className="font-afacad font-bold text-[20px] sm:text-[22px] text-[#1A1A1A]">
            Ubah Password
          </h2>
        </div>

        {/* Password Saat Ini */}
        <div className="space-y-2">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Password Saat Ini
          </label>
          <div
            className={`w-full h-[48px] rounded-[12px] px-[14px] flex items-center gap-2 transition ${
              fieldErrors.currentPassword
                ? "bg-[#FEF3F2] border-[1.5px] border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus-within:border-[#F26A1B]"
            }`}
          >
            <input
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (fieldErrors.currentPassword) {
                  setFieldErrors((prev) => ({ ...prev, currentPassword: "" }));
                }
              }}
              placeholder="Masukkan password saat ini"
              autoComplete="current-password"
              className="flex-1 min-w-0 bg-transparent font-flux text-[16px] text-[#1A1A1A] placeholder:text-[#8A8984] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={
                showCurrent ? "Sembunyikan password" : "Tampilkan password"
              }
              className="p-1 text-[#6B6A66] hover:text-[#1A1A1A] cursor-pointer"
            >
              {showCurrent ? (
                <EyeOff className="size-[20px]" />
              ) : (
                <Eye className="size-[20px]" />
              )}
            </button>
          </div>
          {fieldErrors.currentPassword && (
            <p className="font-flux text-[14px] text-[#D92D20]">
              {fieldErrors.currentPassword}
            </p>
          )}
        </div>

        {/* Password Baru + Indikator Kekuatan 3 Segmen */}
        <div className="space-y-2">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Password Baru
          </label>
          <div
            className={`w-full h-[48px] rounded-[12px] px-[14px] flex items-center gap-2 transition ${
              fieldErrors.newPassword
                ? "bg-[#FEF3F2] border-[1.5px] border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus-within:border-[#F26A1B]"
            }`}
          >
            <input
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (fieldErrors.newPassword) {
                  setFieldErrors((prev) => ({ ...prev, newPassword: "" }));
                }
              }}
              placeholder="Masukkan password baru"
              autoComplete="new-password"
              className="flex-1 min-w-0 bg-transparent font-flux text-[16px] text-[#1A1A1A] placeholder:text-[#8A8984] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={
                showNew ? "Sembunyikan password" : "Tampilkan password"
              }
              className="p-1 text-[#6B6A66] hover:text-[#1A1A1A] cursor-pointer"
            >
              {showNew ? (
                <EyeOff className="size-[20px]" />
              ) : (
                <Eye className="size-[20px]" />
              )}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-[6px] pt-1">
            {[1, 2, 3].map((segment) => (
              <div
                key={segment}
                className={`h-[6px] rounded-full transition-colors ${
                  strength.level >= segment ? strength.barColor : "bg-[#E2E2E0]"
                }`}
              />
            ))}
          </div>

          {strength.label && (
            <p className={`font-flux text-[14px] font-medium ${strength.textColor}`}>
              {strength.label}
            </p>
          )}
          {fieldErrors.newPassword && (
            <p className="font-flux text-[14px] text-[#D92D20]">
              {fieldErrors.newPassword}
            </p>
          )}
        </div>

        {/* Konfirmasi Password Baru */}
        <div className="space-y-2">
          <label className="block font-flux font-semibold text-[16px] text-[#1A1A1A]">
            Konfirmasi Password Baru
          </label>
          <div
            className={`w-full h-[48px] rounded-[12px] px-[14px] flex items-center gap-2 transition ${
              fieldErrors.confirmPassword
                ? "bg-[#FEF3F2] border-[1.5px] border-[#D92D20]"
                : "bg-[#FAFAF8] border border-[#E2E2E0] focus-within:border-[#F26A1B]"
            }`}
          >
            <input
              type={showConfirm ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                }
              }}
              placeholder="Ulangi password baru"
              autoComplete="new-password"
              className="flex-1 min-w-0 bg-transparent font-flux text-[16px] text-[#1A1A1A] placeholder:text-[#8A8984] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={
                showConfirm ? "Sembunyikan password" : "Tampilkan password"
              }
              className="p-1 text-[#6B6A66] hover:text-[#1A1A1A] cursor-pointer"
            >
              {showConfirm ? (
                <EyeOff className="size-[20px]" />
              ) : (
                <Eye className="size-[20px]" />
              )}
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p className="font-flux text-[14px] text-[#D92D20]">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        {/* Persyaratan Password */}
        <div className="space-y-2.5 pt-1">
          {[
            { ok: hasMin8, label: "Minimal 8 karakter" },
            { ok: hasLetterAndNumber, label: "Mengandung huruf dan angka" },
            { ok: matchesConfirm, label: "Sama dengan konfirmasi" },
          ].map((req) => (
            <div key={req.label} className="flex items-center gap-2">
              {req.ok ? (
                <CheckCircle2 className="size-[18px] text-[#16A34A] shrink-0" />
              ) : (
                <Circle className="size-[18px] text-[#9A9892] shrink-0" />
              )}
              <span
                className={`font-flux text-[15px] ${
                  req.ok ? "text-[#1A1A1A]" : "text-[#6B6A66]"
                }`}
              >
                {req.label}
              </span>
            </div>
          ))}
        </div>

        {/* Tombol Aksi */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="h-[44px] px-[22px] rounded-full border border-[#E2E2E0] bg-white hover:bg-[#FAFAF8] font-afacad font-medium text-[17px] text-[#1A1A1A] transition cursor-pointer disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-[44px] px-[24px] rounded-full bg-[#E07A1F] hover:bg-[#cc6b16] font-afacad font-medium text-[17px] text-white transition cursor-pointer disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Password"}
          </button>
        </div>
      </form>
    </div>
  );
}
