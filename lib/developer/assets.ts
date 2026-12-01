import path from 'node:path';

const contentTypes: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
};
const segmentPattern = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * The file for an asset URL's segments, or null when a segment is not a plain name (no `..`, no
 * slashes, no encoded tricks), the extension is not an image, or the result leaves the section folder.
 */
export function assetFilePath(root: string, section: string, segments: string[]): string | null {
  if (!segmentPattern.test(section) || segments.length === 0 || segments.length > 8) return null;
  if (!segments.every((segment) => segmentPattern.test(segment) && !segment.includes('..'))) return null;

  const base = path.resolve(root, section);
  const file = path.resolve(base, ...segments);

  if (!file.startsWith(`${base}${path.sep}`) || !(path.extname(file).toLowerCase() in contentTypes)) return null;

  return file;
}

export function assetContentType(file: string): string {
  return contentTypes[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
}
