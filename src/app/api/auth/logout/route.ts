import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/security/origin";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Permintaan lintas situs ditolak." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  await clearSessionCookie();
  return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
}
