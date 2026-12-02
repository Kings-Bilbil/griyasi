import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validations/cms";
import {
  checkLoginRateLimit,
  recordFailedLogin,
  resetLoginRateLimit,
} from "@/lib/security/rate-limit";

// Dummy bcrypt hash (cost 12) agar waktu verifikasi tetap seragam meski email tidak ditemukan
const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO9z0f2R7J3f2v8k8eQ6K1m9c6x8Y5t8W";

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown-ip";

  try {
    // 1. Cek rate limit persisten di MySQL
    const limit = await checkLoginRateLimit(ip);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(
            limit.retryAfterSeconds / 60
          )} menit.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Email atau password tidak valid." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const admin = await prisma.admin.findUnique({ where: { email } });

    // 2. Selalu jalankan bcrypt.compare (tahan timing side-channel enumeration)
    const hashToCompare = admin ? admin.passwordHash : DUMMY_BCRYPT_HASH;
    const isPasswordValid = await bcrypt.compare(password, hashToCompare);

    if (!admin || !isPasswordValid) {
      await recordFailedLogin(ip);
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    // 3. Login berhasil: reset rate limit & pasang HttpOnly JWT Cookie
    await resetLoginRateLimit(ip);
    await setSessionCookie({
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
