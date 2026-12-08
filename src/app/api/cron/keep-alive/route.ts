import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { deleteCachedMedia } from "@/lib/media-cache";
import { pruneExpiredRateLimits } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

const MEDIA_URL_REGEX =
  /\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp))/gi;

function extractMediaFilenames(input: unknown, target: Set<string>) {
  if (!input) return;
  const text = typeof input === "string" ? input : JSON.stringify(input);
  for (const match of text.matchAll(MEDIA_URL_REGEX)) {
    if (match[1]) {
      target.add(match[1].toLowerCase());
    }
  }
}

async function cleanupOrphanMediaFiles(): Promise<number> {
  const [profileRows, roomImageRows, oldCandidates] = await Promise.all([
    prisma.$queryRaw<
      {
        hero_image_url: string | null;
        about_image_url: string | null;
        about_gallery: unknown;
      }[]
    >`
      SELECT hero_image_url, about_image_url, about_gallery FROM site_profile
    `,
    prisma.$queryRaw<
      { image_url: string | null; detail_image_url: string | null }[]
    >`
      SELECT image_url, detail_image_url FROM room_images
    `,
    prisma.$queryRaw<{ filename: string }[]>`
      SELECT filename
      FROM media_files
      WHERE created_at < DATE_SUB(NOW(3), INTERVAL 24 HOUR)
    `,
  ]);

  const referenced = new Set<string>();
  for (const p of profileRows) {
    extractMediaFilenames(p.hero_image_url, referenced);
    extractMediaFilenames(p.about_image_url, referenced);
    extractMediaFilenames(p.about_gallery, referenced);
  }
  for (const r of roomImageRows) {
    extractMediaFilenames(r.image_url, referenced);
    extractMediaFilenames(r.detail_image_url, referenced);
  }

  let deletedCount = 0;
  for (const row of oldCandidates) {
    if (!referenced.has(row.filename.toLowerCase())) {
      const affected = await prisma.$executeRaw`
        DELETE FROM media_files WHERE filename = ${row.filename}
      `;
      deleteCachedMedia(row.filename);
      deletedCount += Number(affected || 0);
    }
  }

  return deletedCount;
}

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
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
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

    let cleanedRateLimits = 0;
    let cleanedOrphanMedia = 0;

    try {
      cleanedRateLimits = await pruneExpiredRateLimits();
    } catch (cleanupErr) {
      console.error("Rate limit prune error:", cleanupErr);
    }

    try {
      cleanedOrphanMedia = await cleanupOrphanMediaFiles();
    } catch (mediaErr) {
      console.error("Orphan media cleanup error:", mediaErr);
    }

    return NextResponse.json(
      {
        status: "ok",
        lastPingAt: heartbeat.lastPingAt,
        pingCount: heartbeat.pingCount,
        cleanedRateLimits,
        cleanedOrphanMedia,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Keep-alive error:", error);
    return NextResponse.json(
      { error: "Database ping failed" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}