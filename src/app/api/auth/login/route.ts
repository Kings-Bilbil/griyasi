import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validations/cms";
import { extractClientIp, isSameOriginRequest } from "@/lib/security/origin";
import {
  checkDualLoginRateLimit,
  recordDualFailedLogin,
  resetDualLoginRateLimit,
} from "@/lib/security/rate-limit";

// Dummy bcrypt hash (cost 12) agar waktu verifikasi tetap seragam meski email tidak ditemukan
const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKcEeO9z0f2R7J3f2v8k8eQ6K1m9c6x8Y5t8W";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Permintaan lintas situs ditolak." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const ip = extractClientIp(request);

  try {
    // 1. Cek rate limit per IP sebelum memproses body & query user
    const ipLimit = await checkDualLoginRateLimit(ip);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(
            ipLimit.retryAfterSeconds / 60
          )} menit.`,
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(ipLimit.retryAfterSeconds),
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      await recordDualFailedLogin(ip);
      return NextResponse.json(
        { error: "Format payload login tidak valid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      await recordDualFailedLogin(ip);
      return NextResponse.json(
        { error: "Email atau password tidak valid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { email, password } = parsed.data;

    // 2. Cek rate limit kombinasi (IP + Email) agar brute-force terdistribusi ke 1 akun tetap diblokir
    const dualLimit = await checkDualLoginRateLimit(ip, email);
    if (!dualLimit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(
            dualLimit.retryAfterSeconds / 60
          )} menit.`,
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(dualLimit.retryAfterSeconds),
          },
        }
      );
    }

    const admin = await prisma.admin.findUnique({ where: { email } });

    // 3. Selalu jalankan bcrypt.compare (tahan timing side-channel enumeration)
    const hashToCompare = admin ? admin.passwordHash : DUMMY_BCRYPT_HASH;
    const isPasswordValid = await bcrypt.compare(password, hashToCompare);

    if (!admin || !isPasswordValid) {
      await recordDualFailedLogin(ip, email);
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    // 4. Login berhasil: reset rate limit & pasang HttpOnly JWT Cookie
    await resetDualLoginRateLimit(ip, email);
    const versionRows = await prisma.$queryRaw<{ token_version: number }[]>`
      SELECT token_version FROM admins WHERE id = ${admin.id} LIMIT 1
    `;
    const tokenVersion = Number(versionRows[0]?.token_version ?? 0);

    await setSessionCookie({
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
      tokenVersion,
    });

    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
