/** Seeded photos have web-sized WebP copies: /products/x/brand.jpg -> /products/x/w480/brand.webp.
 *  Uploaded images (absolute URLs) are returned unchanged. */
export function webp(url: string, width: 480 | 960): string {
  const m = url.match(/^(\/products\/[^/]+)\/([^/]+)\.jpg$/);
  return m ? `${m[1]}/w${width}/${m[2]}.webp` : url;
}

export function srcSet(url: string): string | undefined {
  const a = webp(url, 480);
  return a === url ? undefined : `${a} 480w, ${webp(url, 960)} 960w`;
}

export function formatPrice(n: number): string {
  return `${n.toLocaleString("en-US")} ₪`;
}
