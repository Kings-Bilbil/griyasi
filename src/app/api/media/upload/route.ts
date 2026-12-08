import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { setCachedMedia } from "@/lib/media-cache";
import { getAdminSession } from "@/lib/auth";
import { validateImageBuffer } from "@/lib/security/file-validator";
import { isSameOriginRequest } from "@/lib/security/origin";
import {
  checkLoginRateLimit,
  recordFailedLogin,
} from "@/lib/security/rate-limit";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_UPLOADS_PER_WINDOW = 30;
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

  const uploadKey = `upload:admin:${session.adminId}`;

  try {
    const uploadLimit = await checkLoginRateLimit(
      uploadKey,
      MAX_UPLOADS_PER_WINDOW
    );
    if (!uploadLimit.allowed) {
      return NextResponse.json(
        {
          error: `Batas unggah foto tercapai. Coba lagi dalam ${Math.ceil(
            uploadLimit.retryAfterSeconds / 60
          )} menit.`,
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(uploadLimit.retryAfterSeconds),
          },
        }
      );
    }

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
        { error: "Ukuran foto maksimal 4 MB." },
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

    await recordFailedLogin(uploadKey);

    // 3. Simpan ke tabel persisten MySQL media_files (kompatibel penuh di Vercel Serverless & Hostinger)
    const safeFilename = `${crypto.randomUUID()}.${check.extension}`;
    await prisma.$executeRaw`
      INSERT INTO media_files (filename, mime_type, data, size, created_at)
      VALUES (${safeFilename}, ${check.mimeType}, ${buffer}, ${buffer.length}, NOW(3))
    `;

    // Hangatkan cache RAM server agar foto baru langsung cepat diakses
    setCachedMedia(safeFilename, buffer, check.mimeType);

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
