import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit

function hashIdentifier(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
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

  const existing = await prisma.loginRateLimit.findUnique({
    where: { identifier: key },
  });

  if (!existing || now > existing.resetAt) {
    await prisma.loginRateLimit.upsert({
      where: { identifier: key },
      update: { count: 1, resetAt: nextReset },
      create: { identifier: key, count: 1, resetAt: nextReset },
    });
  } else {
    await prisma.loginRateLimit.update({
      where: { identifier: key },
      data: { count: { increment: 1 } },
    });
  }
}

export async function resetLoginRateLimit(identifier: string): Promise<void> {
  const key = hashIdentifier(identifier);
  await prisma.loginRateLimit.deleteMany({
    where: { identifier: key },
  });
}
