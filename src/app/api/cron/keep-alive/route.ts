import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function isAuthorized(authHeader: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !authHeader) return false;

  const expected = `Bearer ${secret}`;
  const a = Buffer.from(authHeader);
  const b = Buffer.from(expected);

  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (!isAuthorized(authHeader)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const heartbeat = await prisma.systemHeartbeat.upsert({
      where: { id: 1 },
      update: {
        lastPingAt: new Date(),
        pingCount: { increment: 1 },
      },
      create: {
        id: 1,
        lastPingAt: new Date(),
        pingCount: 1,
      },
    });

    return NextResponse.json({
      status: "ok",
      lastPingAt: heartbeat.lastPingAt,
      pingCount: heartbeat.pingCount,
    });
  } catch (error) {
    console.error("Keep-alive error:", error);
    return NextResponse.json(
      { error: "Database ping failed" },
      { status: 500 }
    );
  }
}