/**
 * Responsive, size-optimised image URLs.
 * Unsplash's CDN (images.unsplash.com) resizes on the fly, so we request a width that fits the slot
 * (auto=format serves WebP/AVIF where supported) instead of shipping the full-resolution original.
 * Any other URL (uploads, other hosts) is returned untouched.
 */
const WIDTHS = [480, 800, 1200, 1600];

const isUnsplash = (url) => {
  try { return new URL(url).hostname === 'images.unsplash.com'; } catch { return false; }
};

export function sizedUrl(url, width = 800) {
  if (!isUnsplash(url)) return url;
  const u = new URL(url);
  ['w', 'h', 'q', 'fit', 'auto', 'crop'].forEach((k) => u.searchParams.delete(k));
  u.searchParams.set('auto', 'format');
  u.searchParams.set('fit', 'crop');
  u.searchParams.set('w', String(width));
  u.searchParams.set('q', '72');
  return u.toString();
}

export function srcSetFor(url) {
  if (!isUnsplash(url)) return undefined;
  return WIDTHS.map((w) => `${sizedUrl(url, w)} ${w}w`).join(', ');
}
