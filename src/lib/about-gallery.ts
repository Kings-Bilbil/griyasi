export const DEFAULT_ABOUT_GALLERY: [string, string, string] = [
  "/figma/tentang-kamar.png",
  "/figma/tentang-km.png",
  "/figma/tentang-dapur.png",
];

function isValidImageUrl(val: unknown): val is string {
  if (typeof val !== "string") return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return (
    (trimmed.startsWith("/") && !trimmed.startsWith("//")) ||
    trimmed.startsWith("https://")
  );
}

/** Normalisasi JSON about_gallery menjadi tepat 3 URL foto yang valid. */
export function normalizeAboutGallery(raw: unknown): [string, string, string] {
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [...DEFAULT_ABOUT_GALLERY];
    }
  }

  if (!Array.isArray(parsed)) {
    return [...DEFAULT_ABOUT_GALLERY];
  }

  return [0, 1, 2].map((idx) => {
    const candidate = parsed[idx];
    return isValidImageUrl(candidate)
      ? candidate.trim()
      : DEFAULT_ABOUT_GALLERY[idx];
  }) as [string, string, string];
}
