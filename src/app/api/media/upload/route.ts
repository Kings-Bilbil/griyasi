import { NextResponse } from "next/server";
import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { getAdminSession } from "@/lib/auth";
import { validateImageBuffer } from "@/lib/security/file-validator";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function POST(request: Request) {
  // 1. Pertahanan lapis kedua: pastikan pengunggah adalah Admin sah
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File foto wajib disertakan." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 2. Validasi ukuran & magic bytes
    const check = validateImageBuffer(buffer);
    if (!check.valid) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    // 3. Simpan dengan nama UUID acak di folder uploads/
    await mkdir(UPLOAD_DIR, { recursive: true });
    const safeFilename = `${crypto.randomUUID()}.${check.extension}`;
    await writeFile(path.join(UPLOAD_DIR, safeFilename), buffer);

    return NextResponse.json({
      url: `/api/media/${safeFilename}`,
      filename: safeFilename,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Gagal mengunggah foto." }, { status: 500 });
  }
}