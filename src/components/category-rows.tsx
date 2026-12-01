"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductCard } from "@/lib/data";
import { formatPrice, srcSet, webp } from "@/lib/images";
import { Chevron } from "./icons";

export type RowCat = { slug: string; name: string; description: string; count: number };
type Labels = { viewAll: string; items: string; priceSoon: string; prev: string; next: string; empty: string; colors: string };

/*
  Each category is a full-bleed band with a horizontal rail of real products.
  One system (same card anatomy, same controls), five personalities:
    tracksuits — paper band, generous 3:4 cards
    jackets    — black band, the page's one inverted moment
    tops       — white band, the first product is set larger, the rest follow
    shoes      — paper band, square cards (shoes read best square)
    pants      — white band, tall narrow 9:16 cards — more pairs per screen
*/
const STYLE: Record<
  string,
  { band: string; card: string; aspect: string; lead?: string; tone: "light" | "dark" }
> = {
  tracksuits: { band: "bg-paper", card: "w-[68vw] sm:w-[38vw] md:w-[29vw] lg:w-[22vw] 2xl:w-[19vw]", aspect: "aspect-[3/4]", tone: "light" },
  jackets: { band: "bg-black text-white", card: "w-[68vw] sm:w-[38vw] md:w-[29vw] lg:w-[23vw] 2xl:w-[20vw]", aspect: "aspect-[3/4]", tone: "dark" },
  tops: {
    band: "bg-surface",
    card: "w-[60vw] sm:w-[32vw] md:w-[25vw] lg:w-[19vw] 2xl:w-[16vw]",
    lead: "w-[80vw] sm:w-[48vw] md:w-[38vw] lg:w-[30vw] 2xl:w-[26vw]",
    aspect: "aspect-[3/4]",
    tone: "light",
  },
  shoes: { band: "bg-paper", card: "w-[62vw] sm:w-[36vw] md:w-[27vw] lg:w-[21vw] 2xl:w-[18vw]", aspect: "aspect-square", tone: "light" },
  pants: { band: "bg-surface", card: "w-[44vw] sm:w-[26vw] md:w-[20vw] lg:w-[15vw] 2xl:w-[13vw]", aspect: "aspect-[9/16]", tone: "light" },
};

const PAD = "px-4 sm:px-10 lg:px-16";

function Card({
  p,
  locale,
  aspect,
  width,
  tone,
  priceSoon,
  colorsLabel,
  eager,
}: {
  p: ProductCard;
  locale: string;
  aspect: string;
  width: string;
  tone: "light" | "dark";
  priceSoon: string;
  colorsLabel: string;
  eager?: boolean;
}) {
  const muted = tone === "dark" ? "text-white/55" : "text-mute";
  return (
    <li className={`${width} shrink-0 snap-start`}>
      <Link href={`/${locale}/product/${p.slug}`} className="group block">
        <div className={`relative overflow-hidden ${tone === "dark" ? "bg-white/5" : "bg-paper"} ${aspect}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={webp(p.image, 480)}
            srcSet={srcSet(p.image)}
            sizes="(min-width:1024px) 24vw, 66vw"
            alt={p.name}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            className="size-full object-cover transition duration-[900ms] ease-out-quint group-hover:scale-[1.035]"
          />
          {p.images[1] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={webp(p.images[1], 480)}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 hidden size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:block"
            />
          )}
          {p.colors > 1 && (
            <span className="t-small absolute bottom-3 start-3 rounded-full bg-black/55 px-2.5 py-0.5 text-white backdrop-blur-sm">
              {p.colors} {colorsLabel}
            </span>
          )}
        </div>
        <div className="mt-3.5">
          <p className="t-name line-clamp-1">{p.brand || p.name}</p>
          <p className={`mt-0.5 ${p.price ? "t-price" : `t-small ${muted}`}`}>
            {p.price ? <span dir="ltr">{formatPrice(p.price)}</span> : priceSoon}
          </p>
        </div>
      </Link>
    </li>
  );
}

export function CategoryRow({
  cat,
  products,
  locale,
  labels,
}: {
  cat: RowCat;
  products: ProductCard[];
  locale: string;
  labels: Labels;
}) {
  const st = STYLE[cat.slug] ?? STYLE.tracksuits;
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft); // RTL scrollLeft is negative
    setEdge({ start: pos < 8, end: pos > max - 8 });
  }, []);

  useEffect(() => {
    update();
    const el = rail.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const amount = el.clientWidth * 0.8 * dir;
    el.scrollBy({ left: rtl ? -amount : amount, behavior: "smooth" });
  };

  const dark = st.tone === "dark";
  const href = `/${locale}/category/${cat.slug}`;
  const btn = `grid size-12 place-items-center rounded-full border transition disabled:opacity-30 disabled:pointer-events-none ${
    dark ? "border-white/30 text-white hover:border-white" : "border-hairline text-ink hover:border-ink"
  }`;

  return (
    <section aria-labelledby={`row-${cat.slug}`} className={`${st.band} py-16 sm:py-24`}>
      <div className={`${PAD} mb-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 sm:mb-12`}>
        <div className="max-w-2xl">
          <h2 id={`row-${cat.slug}`} className="t-h2">
            <Link href={href} className="hover:opacity-80">
              {cat.name}
            </Link>
          </h2>
          <p className={`t-lead mt-3 ${dark ? "text-white/70" : "text-graphite"}`}>{cat.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={href}
            className={`t-ui inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold transition ${
              dark ? "bg-white text-black hover:bg-plus hover:text-white" : "bg-ink text-paper hover:bg-plus hover:text-white"
            }`}
          >
            {labels.viewAll}
            <span className={`t-small font-normal ${dark ? "text-black/55" : "opacity-60"}`}>{cat.count}</span>
          </Link>
          {products.length > 2 && (
            <div className="hidden gap-2 sm:flex">
              <button type="button" className={btn} onClick={() => scroll(-1)} disabled={edge.start} aria-label={labels.prev}>
                <Chevron />
              </button>
              <button type="button" className={btn} onClick={() => scroll(1)} disabled={edge.end} aria-label={labels.next}>
                <Chevron className="rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>

      {products.length === 0 ? (
        <div className={`${PAD}`}>
          <p className={`rounded-2xl border border-dashed px-6 py-16 text-center ${dark ? "border-white/25 text-white/70" : "border-hairline text-graphite"}`}>
            {labels.empty}
          </p>
        </div>
      ) : (
        <ul
          ref={rail}
          className={`rail flex snap-x snap-mandatory items-end gap-4 overflow-x-auto overscroll-x-contain sm:gap-6 ${PAD} scroll-px-4 sm:scroll-px-10 lg:scroll-px-16`}
        >
          {products.map((p, i) => (
            <Card
              key={p.id}
              p={p}
              locale={locale}
              aspect={st.aspect}
              width={i === 0 && st.lead ? st.lead : st.card}
              tone={st.tone}
              priceSoon={labels.priceSoon}
              colorsLabel={labels.colors}
              eager={i < 2}
            />
          ))}
          <li className={`${st.card} shrink-0 snap-start`}>
            <Link
              href={href}
              className={`grid ${st.aspect} place-items-center border text-center transition ${
                dark ? "border-white/20 hover:border-white" : "border-hairline hover:border-ink"
              }`}
            >
              <span>
                <span className="t-h3 block">{labels.viewAll}</span>
                <span className={`t-small mt-1 block ${dark ? "text-white/60" : "text-mute"}`}>
                  {cat.count} {labels.items}
                </span>
              </span>
            </Link>
          </li>
        </ul>
      )}
    </section>
  );
}
