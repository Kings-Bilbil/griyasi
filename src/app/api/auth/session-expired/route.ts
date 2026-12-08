import { NextResponse } from "next/server";
import { clearSessionCookie, getAdminSession } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (session) {
    const response = NextResponse.redirect(
      new URL("/admin/beranda", request.url)
    );
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  await clearSessionCookie();
  const response = NextResponse.redirect(
    new URL("/admin/login?reason=session_expired", request.url)
  );
  response.headers.set("Cache-Control", "no-store");
  return response;
}
