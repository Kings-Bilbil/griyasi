"use client";

import { Suspense, useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSessionExpired = searchParams.get("reason") === "session_expired";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Email atau password tidak sesuai.");
        setLoading(false);
        return;
      }

      router.push("/admin/beranda");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  const hasError = Boolean(error);

  return (
    <main className="min-h-screen w-full bg-[#F26A1B] relative overflow-hidden grid grid-cols-1 lg:grid-cols-[48%_52%]">
      {/* Panel Kiri Putih + Kurva S + Ilustrasi */}
      <div className="relative hidden lg:flex flex-col justify-between p-[44px]">
        <img
          src="/figma/login-curve-s.svg"
          alt=""
          className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
        />

        {/* Logo Gambar Griya SI Kost */}
        <div className="relative z-10">
          <img
            src="/figma/logo-griya-si.png"
            alt="Griya SI Kost dan Homestay"
            className="w-[125px] h-auto object-contain"
          />
        </div>

        {/* Ilustrasi Hunian 7 Layer */}
        <div className="relative z-10 w-[440px] h-[390px] -ml-1 my-auto">
          <img
            src="/figma/login-blush-blob.svg"
            alt=""
            className="absolute inset-[12.8%_11.48%_11.64%_11.57%] w-[76.95%] h-[75.56%]"
          />
          <img
            src="/figma/login-oat-circle.svg"
            alt=""
            className="absolute inset-[20%_68.48%_66.19%_18.91%] w-[12.61%] h-[13.81%]"
          />
          <img
            src="/figma/login-olive-arch.svg"
            alt=""
            className="absolute inset-[24.29%_20.22%_24.29%_61.96%] w-[17.82%] h-[51.42%]"
          />
          <img
            src="/figma/login-house.svg"
            alt=""
            className="absolute inset-[26.43%_26.96%_21.19%_24.35%] w-[48.69%] h-[52.38%]"
          />
          <img
            src="/figma/login-arched-door.svg"
            alt=""
            className="absolute inset-[54.29%_44.78%_21.19%_42.17%] w-[13.05%] h-[24.52%]"
          />
          <img
            src="/figma/login-sage-leaf.svg"
            alt=""
            className="absolute inset-[60.24%_67.89%_17.14%_16.27%] w-[15.84%] h-[22.62%]"
          />
          <img
            src="/figma/login-orange-key.svg"
            alt=""
            className="absolute inset-[59.05%_12.61%_16.43%_64.57%] w-[22.82%] h-[24.52%]"
          />
        </div>

        {/* Hak Cipta */}
        <p className="relative z-10 font-flux text-[15px] leading-[20px] text-[#8A8984]">
          © 2026 Griya SI Kost dan Homestay
        </p>
      </div>

      {/* Panel Kanan Form Login */}
      <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-[100px]">
        {/* Logo khusus mobile */}
        <div className="lg:hidden flex items-center justify-center mb-8 bg-white rounded-2xl px-4 py-2.5 w-fit shadow-sm">
          <img
            src="/figma/logo-griya-si.png"
            alt="Griya SI Kost dan Homestay"
            className="w-[110px] h-auto object-contain"
          />
        </div>

        <div className="w-full max-w-[400px] mx-auto lg:mx-0 space-y-[18px]">
          <div className="space-y-2">
            <h1 className="font-afacad font-bold text-[40px] sm:text-[52px] leading-[1.12] text-white">
              Masuk Admin
            </h1>
            <p className="font-flux text-[17px] sm:text-[18px] leading-[24px] text-[#2A3626]">
              Gunakan akun yang sudah diberikan developer.
            </p>
          </div>

          {isSessionExpired && !hasError && (
            <div className="bg-[#FFFBEB] border border-[#FCD34D] rounded-[12px] px-[14px] py-2.5 flex items-center gap-[10px]">
              <p className="font-flux font-semibold text-[14px] leading-[20px] text-[#92400E]">
                Sesi Anda telah berakhir karena password diperbarui. Silakan masuk kembali dengan password baru.
              </p>
            </div>
          )}

          {hasError && (
            <div className="bg-[#FEF3F2] border border-[#FDA29B] rounded-[12px] min-h-[48px] px-[14px] py-2.5 flex items-center gap-[10px]">
              <img
                src="/figma/alert-circle.svg"
                alt=""
                className="size-[20px] shrink-0"
              />
              <p className="font-flux font-semibold text-[15px] leading-[20px] text-[#B42318]">
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-[18px]">
            <div className="space-y-[8px]">
              <label className="block font-flux font-semibold text-[17px] leading-[22px] text-[#2A3626]">
                Email
              </label>
              <input
                type="email"
                name="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                placeholder="nama@email.com"
                className={`w-full h-[54px] rounded-[14px] px-[18px] font-flux text-[17px] text-[#1A1A1A] placeholder:text-[#8A8984] focus:outline-none transition ${
                  hasError
                    ? "bg-[#FEF3F2] border-[1.5px] border-[#D92D20]"
                    : "bg-white border border-transparent focus:ring-2 focus:ring-[#2A3626]"
                }`}
              />
            </div>

            <div className="space-y-[8px]">
              <label className="block font-flux font-semibold text-[17px] leading-[22px] text-[#2A3626]">
                Password
              </label>
              <div
                className={`w-full h-[54px] rounded-[14px] px-[18px] flex items-center gap-3 transition ${
                  hasError
                    ? "bg-[#FEF3F2] border-[1.5px] border-[#D92D20]"
                    : "bg-white border border-transparent focus-within:ring-2 focus-within:ring-[#2A3626]"
                }`}
              >
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="••••••••"
                  className="flex-1 min-w-0 bg-transparent font-flux text-[17px] text-[#1A1A1A] placeholder:text-[#8A8984] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  className="shrink-0 p-1 opacity-80 hover:opacity-100 cursor-pointer"
                >
                  <img
                    src="/figma/login-eye.svg"
                    alt=""
                    className="size-[22px]"
                  />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[56px] rounded-[14px] bg-[#2A3626] hover:bg-[#1f291c] text-white font-afacad font-semibold text-[19px] leading-[26px] flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-75"
            >
              {loading && <Loader2 className="size-5 animate-spin shrink-0" />}
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#F26A1B]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
