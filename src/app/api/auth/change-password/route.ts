import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  getAdminSession,
  setSessionCookie,
} from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/cms";
import { extractClientIp, isSameOriginRequest } from "@/lib/security/origin";
import {
  checkLoginRateLimit,
  recordFailedLogin,
  resetLoginRateLimit,
} from "@/lib/security/rate-limit";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Permintaan lintas situs ditolak." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const session = await getAdminSession();
  if (!session) {
    await clearSessionCookie();
    return NextResponse.json(
      { error: "Sesi habis, silakan login kembali." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const ip = extractClientIp(request);
  const ipKey = `chgpw:ip:${ip}`;
  const adminKey = `chgpw:admin:${session.adminId}`;

  try {
    const [ipLimit, adminLimit] = await Promise.all([
      checkLoginRateLimit(ipKey),
      checkLoginRateLimit(adminKey),
    ]);

    if (!ipLimit.allowed || !adminLimit.allowed) {
      const retryAfter = Math.max(
        ipLimit.retryAfterSeconds,
        adminLimit.retryAfterSeconds
      );
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan ubah password. Coba lagi dalam ${Math.ceil(
            retryAfter / 60
          )} menit.`,
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(retryAfter),
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format payload tidak valid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || "Data password tidak valid.",
          field: firstIssue?.path[0] ? String(firstIssue.path[0]) : undefined,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { currentPassword, newPassword } = parsed.data;

    const rows = await prisma.$queryRaw<
      { password_hash: string; token_version: number }[]
    >`
      SELECT password_hash, token_version
      FROM admins
      WHERE id = ${session.adminId}
      LIMIT 1
    `;
    const adminRow = rows[0];
    if (!adminRow) {
      return NextResponse.json(
        { error: "Akun admin tidak ditemukan." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const isCurrentValid = await bcrypt.compare(
      currentPassword,
      adminRow.password_hash
    );
    if (!isCurrentValid) {
      await Promise.all([
        recordFailedLogin(ipKey),
        recordFailedLogin(adminKey),
      ]);
      return NextResponse.json(
        { error: "Password saat ini salah.", field: "currentPassword" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (newPassword === currentPassword) {
      return NextResponse.json(
        {
          error: "Password baru tidak boleh sama dengan password saat ini.",
          field: "newPassword",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    const currentVersion = Number(adminRow.token_version ?? 0);
    const nextVersion = currentVersion + 1;

    const affectedRows = await prisma.$executeRaw`
      UPDATE admins
      SET password_hash = ${newHash},
          token_version = token_version + 1,
          updated_at = NOW(3)
      WHERE id = ${session.adminId} AND token_version = ${currentVersion}
    `;

    if (Number(affectedRows) === 0) {
      return NextResponse.json(
        {
          error:
            "Password baru saja diubah dari perangkat lain. Silakan muat ulang halaman.",
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    await Promise.all([
      resetLoginRateLimit(ipKey),
      resetLoginRateLimit(adminKey),
    ]);

    await setSessionCookie({
      adminId: session.adminId,
      email: session.email,
      name: session.name,
      tokenVersion: nextVersion,
    });

    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan password baru." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
