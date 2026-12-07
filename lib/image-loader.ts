// Static export has no image server: pick the nearest pre-sized copy made by scripts/photo-sizes.ts.
export default function imageLoader({ src, width }: { src: string; width: number }) {
  const m = src.match(/^\/photos\/([^/?]+\.webp)(\?.*)?$/);
  if (!m || width > 1080) return src;
  return `/photos/w${width <= 640 ? 640 : 1080}/${m[1]}${m[2] ?? ""}`;
}
