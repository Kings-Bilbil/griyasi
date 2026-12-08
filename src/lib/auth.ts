import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "griyasi_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24; // 24 jam

export interface AdminSession {
  adminId: number;
  email: string;
  name: string;
  tokenVersion?: number;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET tidak valid (wajib minimal 32 karakter di .env)");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: AdminSession): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.adminId !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return {
      adminId: payload.adminId,
      email: payload.email,
      name: payload.name,
      tokenVersion:
        typeof payload.tokenVersion === "number" ? payload.tokenVersion : 0,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: AdminSession): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;

  try {
    const rows = await prisma.$queryRaw<
      { token_version: number; name: string; email: string }[]
    >`
      SELECT token_version, name, email
      FROM admins
      WHERE id = ${session.adminId}
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) return null;

    const currentVersion = Number(row.token_version ?? 0);
    if (currentVersion !== (session.tokenVersion ?? 0)) {
      return null;
    }

    return {
      adminId: session.adminId,
      email: row.email,
      name: row.name,
      tokenVersion: currentVersion,
    };
  } catch {
    return null;
  }
}