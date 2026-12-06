/**
 * Image allowlist for /api/admin/upload. The type is decided from the file's
 * leading bytes, not from the browser-supplied name or MIME type, so a renamed
 * HTML/JS/SVG file cannot be stored and later served same-origin from /media.
 * SVG is deliberately excluded: it can carry script.
 */

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export type ImageType = { mime: string; ext: string };

export const ALLOWED_IMAGE_TYPES: readonly ImageType[] = [
  { mime: 'image/jpeg', ext: 'jpg' },
  { mime: 'image/png', ext: 'png' },
  { mime: 'image/gif', ext: 'gif' },
  { mime: 'image/webp', ext: 'webp' },
  { mime: 'image/avif', ext: 'avif' }
];

const ALLOWED_MIMES = new Set(ALLOWED_IMAGE_TYPES.map((t) => t.mime));

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

export function sniffImageType(bytes: Uint8Array): ImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    ascii(bytes, 1, 3) === 'PNG' &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (bytes.length >= 6 && (ascii(bytes, 0, 6) === 'GIF87a' || ascii(bytes, 0, 6) === 'GIF89a')) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (bytes.length >= 12 && ascii(bytes, 4, 4) === 'ftyp') {
    const brand = ascii(bytes, 8, 4);
    if (brand === 'avif' || brand === 'avis') return { mime: 'image/avif', ext: 'avif' };
  }
  return null;
}

/** True for content types /media may serve inline. */
export function isAllowedImageMime(mime: string | undefined | null): boolean {
  if (!mime) return false;
  return ALLOWED_MIMES.has(mime.split(';')[0].trim().toLowerCase());
}
