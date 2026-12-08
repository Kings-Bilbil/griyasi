import { NextResponse } from "next/server";
import path from "path";
import { readFile } from "fs/promises";
import { prisma } from "@/lib/prisma";

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
const SAFE_FILENAME_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

const MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function buildImageHeaders(contentType: string, filename: string) {
  return {
    "Content-Type": contentType,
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

  try {
    const rows = await prisma.$queryRaw<{ mime_type: string; data: Uint8Array }[]>`
      SELECT mime_type, data FROM media_files WHERE filename = ${filename} LIMIT 1
    `;
    const record = rows[0];
    if (record) {
      return new NextResponse(Buffer.from(record.data), {
        status: 200,
        headers: buildImageHeaders(
          record.mime_type || MIME_MAP[ext] || "application/octet-stream",
          filename
        ),
      });
    }
  } catch (error) {
    console.error("Media DB lookup error:", error);
  }

  // Fallback file lokal bila masih tersimpan di disk uploads/
  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(`${UPLOAD_DIR}${path.sep}`)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  try {
    const fileBuffer = await readFile(resolvedPath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: buildImageHeaders(
        MIME_MAP[ext] || "application/octet-stream",
        filename
      ),
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
