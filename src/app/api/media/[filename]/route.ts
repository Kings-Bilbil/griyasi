import { NextResponse } from "next/server";
import path from "path";
import { readFile } from "fs/promises";

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
const SAFE_FILENAME_REGEX = /^[0-9a-f-]{36}\.(jpg|png|webp)$/i;

const MIME_MAP: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;

  // Anti Path Traversal: hanya izinkan format UUID.ext yang valid + containment path check
  if (!SAFE_FILENAME_REGEX.test(filename)) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const resolvedPath = path.resolve(UPLOAD_DIR, filename);
  if (!resolvedPath.startsWith(`${UPLOAD_DIR}${path.sep}`)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const ext = filename.split(".").pop()?.toLowerCase() ?? "";

  try {
    const fileBuffer = await readFile(resolvedPath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] || "application/octet-stream",
        "Content-Disposition": `inline; filename="${filename}"`,
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
