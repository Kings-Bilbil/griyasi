import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, getAdminSession } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/security/origin";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Permintaan lintas situs ditolak." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const session = await getAdminSession();
  if (session) {
    try {
      await prisma.$executeRaw`
        UPDATE admins
        SET token_version = token_version + 1,
            updated_at = NOW(3)
        WHERE id = ${session.adminId}
      `;
    } catch (error) {
      console.error("Logout token revocation error:", error);
    }
  }

  await clearSessionCookie();
  return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
}
