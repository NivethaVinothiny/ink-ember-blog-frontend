import { sizedUrl, srcSetFor } from './lib/images';

const u = 'https://images.unsplash.com/photo-1603984042729-a34adc2ac9d0?auto=format&fit=crop&w=1600&q=75';

test('Unsplash URLs are rewritten to the requested width with auto format', () => {
  const out = new URL(sizedUrl(u, 480));
  expect(out.hostname).toBe('images.unsplash.com');
  expect(out.pathname).toBe('/photo-1603984042729-a34adc2ac9d0');
  expect(out.searchParams.get('w')).toBe('480');
  expect(out.searchParams.get('auto')).toBe('format');
});

test('srcSet lists several widths for Unsplash images only', () => {
  expect(srcSetFor(u).split(',').length).toBe(4);
  expect(srcSetFor('http://localhost:5000/api/uploads/abc')).toBeUndefined();
});

test('non-Unsplash and invalid URLs pass through untouched', () => {
  expect(sizedUrl('http://localhost:5000/api/uploads/abc', 800)).toBe('http://localhost:5000/api/uploads/abc');
  expect(sizedUrl('not a url', 800)).toBe('not a url');
});
