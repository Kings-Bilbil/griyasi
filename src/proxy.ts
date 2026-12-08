import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const isLoginPage = pathname === "/admin/login";

  // Jika belum login dan mencoba membuka halaman admin selain /admin/login
  if (!session && !isLoginPage) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // Jika sudah login tapi membuka /admin/login, arahkan langsung ke CMS
  // (kecuali sedang diarahkan karena sesi kedaluwarsa setelah ganti password)
  if (
    session &&
    isLoginPage &&
    request.nextUrl.searchParams.get("reason") !== "session_expired"
  ) {
    return NextResponse.redirect(new URL("/admin/beranda", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};