import { NextResponse } from "next/server";
import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { getAdminSession } from "@/lib/auth";
import { validateImageBuffer } from "@/lib/security/file-validator";
import { isSameOriginRequest } from "@/lib/security/origin";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Permintaan lintas situs ditolak." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  // 1. Pertahanan lapis kedua: pastikan pengunggah adalah Admin sah
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File foto wajib disertakan." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Cek ukuran sebelum membaca buffer penuh ke memori
    if (file.size <= 0) {
      return NextResponse.json(
        { error: "File foto tidak boleh kosong." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Ukuran foto maksimal 5 MB." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 2. Validasi ukuran & magic bytes
    const check = validateImageBuffer(buffer);
    if (!check.valid) {
      return NextResponse.json(
        { error: check.error },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // 3. Simpan dengan nama UUID acak di folder uploads/
    await mkdir(UPLOAD_DIR, { recursive: true });
    const safeFilename = `${crypto.randomUUID()}.${check.extension}`;
    await writeFile(path.join(UPLOAD_DIR, safeFilename), buffer);

    return NextResponse.json(
      {
        url: `/api/media/${safeFilename}`,
        filename: safeFilename,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah foto." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
