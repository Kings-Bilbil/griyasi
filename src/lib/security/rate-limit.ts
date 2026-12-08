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

export async function checkLoginRateLimit(
  identifier: string,
  maxAttempts: number = MAX_ATTEMPTS
): Promise<{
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

  if (entry.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt.getTime() - now.getTime()) / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export async function recordFailedLogin(
  identifier: string,
  windowMs: number = WINDOW_MS
): Promise<void> {
  const key = hashIdentifier(identifier);
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  await prisma.$executeRaw`
    INSERT INTO login_rate_limits (identifier, count, reset_at)
    VALUES (${key}, 1, ${nextReset})
    ON DUPLICATE KEY UPDATE
      count = IF(reset_at < ${now}, 1, count + 1),
      reset_at = IF(reset_at < ${now}, ${nextReset}, reset_at)
  `;
}

export async function pruneExpiredRateLimits(): Promise<number> {
  const deleted = await prisma.$executeRaw`
    DELETE FROM login_rate_limits WHERE reset_at < NOW(3)
  `;
  return Number(deleted || 0);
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
