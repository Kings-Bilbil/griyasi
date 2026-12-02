const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export type ValidImageResult =
  | { valid: true; extension: "jpg" | "png" | "webp"; mimeType: string }
  | { valid: false; error: string };

export function validateImageBuffer(buffer: Buffer): ValidImageResult {
  if (buffer.length === 0) {
    return { valid: false, error: "File kosong." };
  }

  if (buffer.length > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: "Ukuran foto maksimal 5 MB." };
  }

  // Cek Magic Bytes (tanda tangan asli di byte awal file)
  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;

  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  if (isJpeg) return { valid: true, extension: "jpg", mimeType: "image/jpeg" };
  if (isPng) return { valid: true, extension: "png", mimeType: "image/png" };
  if (isWebp) return { valid: true, extension: "webp", mimeType: "image/webp" };

  return {
    valid: false,
    error: "Format foto tidak valid. Hanya menerima JPG, PNG, atau WebP asli.",
  };
}