function collectAllowedHosts(request: Request): string[] {
  const hosts: string[] = [];

  const directHost = request.headers.get("host");
  if (directHost) {
    hosts.push(
      ...directHost
        .split(",")
        .map((v) => v.trim().toLowerCase())
        .filter(Boolean)
    );
  }

  if (process.env.VERCEL === "1") {
    const forwardedHost = request.headers.get("x-forwarded-host");
    if (forwardedHost) {
      hosts.push(
        ...forwardedHost
          .split(",")
          .map((v) => v.trim().toLowerCase())
          .filter(Boolean)
      );
    }
  }

  const runtimeEnv = process.env;
  const configuredUrls = [
    runtimeEnv["NEXT_PUBLIC_SITE_URL"],
    runtimeEnv["VERCEL_URL"] ? `https://${runtimeEnv["VERCEL_URL"]}` : undefined,
  ];
  for (const raw of configuredUrls) {
    if (!raw) continue;
    try {
      hosts.push(new URL(raw).host.toLowerCase());
    } catch {
      // Abaikan URL env yang tidak valid
    }
  }

  return Array.from(new Set(hosts));
}

/**
 * Memastikan request mutasi/autentikasi berasal dari origin yang sama
 * untuk mencegah serangan Cross-Site Request Forgery (CSRF).
 */
export function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (secFetchSite === "cross-site") {
    return false;
  }

  const sourceUrl =
    request.headers.get("origin") || request.headers.get("referer");
  if (!sourceUrl) {
    return secFetchSite === "same-origin";
  }

  const candidateHosts = collectAllowedHosts(request);
  if (candidateHosts.length === 0) {
    return false;
  }

  try {
    const parsedSource = new URL(sourceUrl);
    if (
      process.env.NODE_ENV === "production" &&
      parsedSource.protocol !== "https:" &&
      parsedSource.hostname !== "localhost" &&
      parsedSource.hostname !== "127.0.0.1"
    ) {
      return false;
    }
    return candidateHosts.includes(parsedSource.host.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Mengambil IP klien terbaik dari header proxy standar untuk rate limiting.
 */
export function extractClientIp(request: Request): string {
  const singleHop =
    (process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")
      : null) ||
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
