import Link from "next/link";
import type { ProductCard } from "@/lib/data";
import { formatPrice, srcSet, webp } from "@/lib/images";

/** Photo-first product tile. The photo is the product; text stays small and quiet. */
export function ProductTile({
  p,
  locale,
  priceSoon,
  colorsLabel,
  sizes = "(min-width: 1024px) 22vw, 45vw",
  aspect = "aspect-[3/4]",
}: {
  p: ProductCard;
  locale: string;
  priceSoon: string;
  colorsLabel?: (n: number) => string;
  sizes?: string;
  aspect?: string;
}) {
  return (
    <Link href={`/${locale}/product/${p.slug}`} className="group block">
      <div className={`relative overflow-hidden bg-surface ${aspect}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={webp(p.image, 480)}
          srcSet={srcSet(p.image)}
          sizes={sizes}
          alt={[p.brand, p.name].filter(Boolean).join(" – ")}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition duration-700 ease-out-quint group-hover:scale-[1.04]"
        />
        {p.images[1] && (
          // second photo shows on hover (desktop only)
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={webp(p.images[1], 480)}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 hidden size-full object-cover opacity-0 transition duration-500 group-hover:opacity-100 md:block"
          />
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <p className="truncate font-medium text-ink">{p.brand || p.name}</p>
        <p className={`shrink-0 text-sm ${p.price ? "font-semibold text-ink" : "text-mute"}`} dir="ltr">
          {p.price ? formatPrice(p.price) : priceSoon}
        </p>
      </div>
      {colorsLabel && p.colors > 1 && <p className="mt-0.5 text-sm text-mute">{colorsLabel(p.colors)}</p>}
    </Link>
  );
}
