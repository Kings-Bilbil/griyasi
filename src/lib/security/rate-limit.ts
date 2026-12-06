import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit

function hashIdentifier(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function normalizeEmailKey(email?: string): string | null {
  const clean = email?.trim().toLowerCase();
  return clean ? `email:${clean}` : null;
}

export async function checkLoginRateLimit(identifier: string): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const key = hashIdentifier(identifier);
  const now = new Date();

  const entry = await prisma.loginRateLimit.findUnique({
    where: { identifier: key },
  });

  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt.getTime() - now.getTime()) / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export async function recordFailedLogin(identifier: string): Promise<void> {
  const key = hashIdentifier(identifier);
  const now = new Date();
  const nextReset = new Date(now.getTime() + WINDOW_MS);

  await prisma.$transaction(async (tx) => {
    const existing = await tx.loginRateLimit.findUnique({
      where: { identifier: key },
    });

    if (!existing || now > existing.resetAt) {
      await tx.loginRateLimit.upsert({
        where: { identifier: key },
        update: { count: 1, resetAt: nextReset },
        create: { identifier: key, count: 1, resetAt: nextReset },
      });
    } else {
      await tx.loginRateLimit.update({
        where: { identifier: key },
        data: { count: { increment: 1 } },
      });
    }
  });
}

export async function resetLoginRateLimit(identifier: string): Promise<void> {
  const key = hashIdentifier(identifier);
  await prisma.loginRateLimit.deleteMany({
    where: { identifier: key },
  });
}

export async function checkDualLoginRateLimit(
  ip: string,
  email?: string
): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const ipKey = `ip:${ip}`;
  const emailKey = normalizeEmailKey(email);

  const ipResult = await checkLoginRateLimit(ipKey);
  if (!emailKey) return ipResult;

  const emailResult = await checkLoginRateLimit(emailKey);
  const maxRetry = Math.max(
    ipResult.allowed ? 0 : ipResult.retryAfterSeconds,
    emailResult.allowed ? 0 : emailResult.retryAfterSeconds
  );

  return {
    allowed: ipResult.allowed && emailResult.allowed,
    retryAfterSeconds: maxRetry,
  };
}

export async function recordDualFailedLogin(
  ip: string,
  email?: string
): Promise<void> {
  await recordFailedLogin(`ip:${ip}`);
  const emailKey = normalizeEmailKey(email);
  if (emailKey) {
    await recordFailedLogin(emailKey);
  }
}

export async function resetDualLoginRateLimit(
  ip: string,
  email?: string
): Promise<void> {
  const keys = [hashIdentifier(`ip:${ip}`)];
  const emailKey = normalizeEmailKey(email);
  if (emailKey) {
    keys.push(hashIdentifier(emailKey));
  }

  await prisma.loginRateLimit.deleteMany({
    where: { identifier: { in: keys } },
  });
}
