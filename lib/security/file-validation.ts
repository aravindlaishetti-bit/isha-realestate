export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_SELLER_IMAGES = 5;
export const MAX_PROPERTY_IMAGES = 20;

export function extensionForMime(mime: string): string | null {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    default:
      return null;
  }
}

/** Verify actual file magic bytes so renamed executable/malicious files are rejected. */
export function verifyImageMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;

  if (mime === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mime === "image/webp") {
    const riff =
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    return riff && webp;
  }
  if (mime === "image/avif") {
    const ftyp =
      bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
    const brand =
      bytes[8] === 0x61 && bytes[9] === 0x76 && bytes[10] === 0x69 && bytes[11] === 0x66;
    return ftyp && brand;
  }
  return false;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `Unsupported file "${file.name}". Please upload JPG, PNG, WEBP or AVIF images.`;
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" must be between 1 byte and 5 MB in size.`;
  }
  return null;
}

export async function validateImageFileContent(file: File): Promise<string | null> {
  const basicError = validateImageFile(file);
  if (basicError) return basicError;
  const buffer = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  if (!verifyImageMagicBytes(buffer, file.type)) {
    return `"${file.name}" does not appear to be a valid image file.`;
  }
  return null;
}
