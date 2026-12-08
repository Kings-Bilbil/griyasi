import { NextResponse } from "next/server";
import path from "path";
import { readFile } from "fs/promises";
import { prisma } from "@/lib/prisma";
import { getOrLoadMedia } from "@/lib/media-cache";

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
const SAFE_FILENAME_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

const MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function buildImageHeaders(
  contentType: string,
  filename: string,
  contentLength: number
) {
  return {
    "Content-Type": contentType,
    "Content-Length": String(contentLength),
    "Content-Disposition": `inline; filename="${filename}"`,
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cache-Control": "public, max-age=31536000, immutable",
    "CDN-Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;

  // Anti Path Traversal: hanya izinkan format UUID.ext yang valid
  if (!SAFE_FILENAME_REGEX.test(filename)) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const ext = filename.split(".").pop()?.toLowerCase() ?? "";

  const media = await getOrLoadMedia(filename, async () => {
    try {
      const rows = await prisma.$queryRaw<{ mime_type: string; data: Uint8Array }[]>`
        SELECT mime_type, data FROM media_files WHERE filename = ${filename} LIMIT 1
      `;
      const record = rows[0];
      if (record) {
        const buffer = Buffer.from(record.data);
        return {
          data: buffer,
          mimeType:
            record.mime_type || MIME_MAP[ext] || "application/octet-stream",
          size: buffer.length,
        };
      }
    } catch (error) {
      console.error("Media DB lookup error:", error);
    }

    // Fallback file lokal bila masih tersimpan di disk uploads/
    const resolvedPath = path.resolve(UPLOAD_DIR, filename);
    if (!resolvedPath.startsWith(`${UPLOAD_DIR}${path.sep}`)) {
      return null;
    }

    try {
      const fileBuffer = await readFile(resolvedPath);
      return {
        data: fileBuffer,
        mimeType: MIME_MAP[ext] || "application/octet-stream",
        size: fileBuffer.length,
      };
    } catch {
      return null;
    }
  });

  if (!media) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(media.data), {
    status: 200,
    headers: buildImageHeaders(media.mimeType, filename, media.size),
  });
}
