/**
 * Memastikan request mutasi/autentikasi berasal dari origin yang sama
 * untuk mencegah serangan Cross-Site Request Forgery (CSRF).
 */
export function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (secFetchSite === "cross-site") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const rawHost =
    request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  const expectedHost = rawHost.split(",")[0]?.trim().toLowerCase();

  if (!expectedHost) {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

/**
 * Mengambil IP klien terbaik dari header proxy standar untuk rate limiting.
 */
export function extractClientIp(request: Request): string {
  const singleHop =
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip");

  if (singleHop) {
    const clean = singleHop.split(",")[0]?.trim();
    if (clean) return clean.slice(0, 64);
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const candidate = parts[0];
    if (candidate) return candidate.slice(0, 64);
  }

  return "unknown-ip";
}
