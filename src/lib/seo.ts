export function getSiteUrl(): string {
  const runtimeEnv = process.env;
  const raw = (
    runtimeEnv["NEXT_PUBLIC_SITE_URL"] ||
    (runtimeEnv["VERCEL_URL"] ? `https://${runtimeEnv["VERCEL_URL"]}` : "") ||
    "http://localhost:3000"
  ).trim();

  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    new URL(candidate);
  } catch {
    return "http://localhost:3000";
  }

  return candidate.replace(/\/+$/, "");
}

export function isSearchIndexAllowed(): boolean {
  return process.env.ALLOW_SEARCH_INDEX === "true";
}

/**
 * Mengamankan JSON-LD dari potensi XSS injection (tag </script> & line separators)
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
