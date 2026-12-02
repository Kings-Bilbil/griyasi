import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getOptimizedDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;

  const separator = raw.includes("?") ? "&" : "?";
  const extras: string[] = [];
  if (!raw.includes("connection_limit=")) extras.push("connection_limit=3");
  if (!raw.includes("connect_timeout=")) extras.push("connect_timeout=30");
  if (!raw.includes("pool_timeout=")) extras.push("pool_timeout=30");

  return extras.length > 0 ? `${raw}${separator}${extras.join("&")}` : raw;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: getOptimizedDatabaseUrl(),
      },
    },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
