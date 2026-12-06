export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";

  return raw.replace(/\/+$/, "");
}

export function isSearchIndexAllowed(): boolean {
  return process.env.ALLOW_SEARCH_INDEX === "true";
}

/**
 * Mengamankan JSON-LD dari potensi XSS injection (tag </script>)
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
