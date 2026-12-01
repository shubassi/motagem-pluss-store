"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { srcSet, webp } from "@/lib/images";
import { PlusMark } from "./icons";

export type Slide = {
  image: string;
  title: string;
  subtitle: string;
  href: string;
  alt: string;
};

type Labels = {
  shop: string;
  prev: string;
  next: string;
  goTo: string;
  collection: string;
  winter: string;
  brandsRing: string;
  social: string;
};

const DURATION = 7000;
const pad = (n: number) => String(n).padStart(2, "0");

/** Black disc with the logo's "+" at its centre; our brand names run around it and turn slowly. */
function BrandRing({ brands, label, href, className = "" }: { brands: string[]; label: string; href: string; className?: string }) {
  const text = `${brands.join(" • ")} • `.toUpperCase();
  const id = `ring-${useId().replace(/:/g, "")}`;
  return (
    <Link href={href} aria-label={label} className={`group relative grid aspect-square place-items-center rounded-full ${className}`}>
      <svg viewBox="0 0 200 200" className="hx-spin absolute inset-0 size-full" aria-hidden direction="ltr" style={{ direction: "ltr" }}>
        <defs>
          <path id={id} d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
        </defs>
        <text direction="ltr" className="fill-current text-ink" style={{ fontFamily: '"Heebo Variable", sans-serif', fontWeight: 600, letterSpacing: "0.2em" }} fontSize="13">
          <textPath href={`#${id}`} textLength="515" lengthAdjust="spacingAndGlyphs">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="grid size-[50%] place-items-center rounded-full bg-black transition duration-500 group-hover:scale-105">
        <PlusMark width="40%" height="40%" className="text-plus" strokeWidth={2.6} />
      </span>
    </Link>
  );
}

function Arrow({ dir }: { dir: "prev" | "next" }) {
  // RTL: "next" points left
  return (
    <svg viewBox="0 0 24 24" className="h-[1.15em] w-[1.15em]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
      {dir === "next" ? <path d="M19 12H5m6-6-6 6 6 6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
    </svg>
  );
}

/*
  Desktop: a wide campaign banner, 1568 × 471 (≈ 10:3), laid out exactly like the reference and mirrored
  for RTL. All positions and sizes are proportional to the banner width, so it keeps its composition
  from laptop to large screens.
    start edge  : vertical social links
    start 11.6% : winter-collection line, two-line title, short rule, copy, two buttons (44px tall at 1568)
    centre      : the product photo, its edges dissolved into the background
    end side    : brand ring (upper), counter 01 / 04 and the two square arrows (lower)
  Mobile/tablet: photo on top, copy and controls underneath.
*/
export function Hero({
  slides,
  brands,
  social,
  collectionHref,
  labels,
}: {
  slides: Slide[];
  brands: string[];
  social: { instagram: string; facebook: string; tiktok: string };
  collectionHref: string;
  labels: Labels;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const n = slides.length;
  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (paused || reduced || n < 2) return;
    const t = setTimeout(() => go(index + 1), DURATION);
    return () => clearTimeout(t);
  }, [index, paused, reduced, n, go]);

  const startX = useRef<number | null>(null);
  if (!n) return null;
  const s = slides[index];

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => (startX.current = e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (startX.current === null) return;
      const dx = e.changedTouches[0].clientX - startX.current;
      if (Math.abs(dx) > 40) go(index + (dx > 0 ? 1 : -1));
      startX.current = null;
    },
  };

  const photos = (sizes: string, className: string) =>
    slides.map((slide, i) => (
      <div
        key={i}
        aria-hidden={i !== index}
        className={`absolute overflow-hidden transition-opacity duration-[1100ms] ease-out ${className} ${i === index ? "z-10 opacity-100" : "z-0 opacity-0"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={webp(slide.image, 960)}
          srcSet={srcSet(slide.image)}
          sizes={sizes}
          alt={i === index ? slide.alt : ""}
          fetchPriority={i === 0 ? "high" : "auto"}
          loading={i === 0 ? "eager" : "lazy"}
          className={`size-full object-cover ${i === index && !reduced ? "hx-kenburns" : ""}`}
          style={i === index ? { animationDuration: `${DURATION + 2000}ms` } : undefined}
        />
      </div>
    ));

  const copy = (
    <div key={`c-${index}`}>
      <p className="hx-fade hero-eyebrow text-[#9a7b5b] dark:text-[#c4a27f]">{labels.winter}</p>
      <h1 className="hero-title text-ink">
        {s.title.split(" ").map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span className="hx-rise inline-block" style={{ animationDelay: `${80 + i * 90}ms` }}>
              {w}
              {" "}
            </span>
          </span>
        ))}
      </h1>
      <span className="hx-fade hero-rule block bg-[#9a7b5b] dark:bg-[#c4a27f]" aria-hidden />
      <p className="hx-fade hero-copy text-graphite">{s.subtitle}</p>
      <div className="hx-fade hero-actions flex flex-wrap">
        <Link href={s.href} className="hero-btn bg-ink text-paper transition hover:bg-plus hover:text-white">
          {labels.shop}
          <Arrow dir="next" />
        </Link>
        <Link href={collectionHref} className="hero-btn border border-ink/35 text-ink transition hover:border-ink">
          {labels.collection}
        </Link>
      </div>
    </div>
  );

  const counter = (cls: string) => (
    <div className={cls}>
      <p className="hero-counter flex items-baseline tabular-nums" dir="ltr" aria-live="polite">
        <span className="hero-counter-big leading-none text-ink">{pad(index + 1)}</span>
        <span className="text-graphite">/ {pad(n)}</span>
      </p>
    </div>
  );

  const arrows = (cls: string) => (
    <div className={`flex ${cls}`}>
      <button type="button" onClick={() => go(index - 1)} aria-label={labels.prev} className="hero-arrow border border-ink/30 text-ink transition hover:border-ink">
        <Arrow dir="prev" />
      </button>
      <button type="button" onClick={() => go(index + 1)} aria-label={labels.next} className="hero-arrow bg-ink text-paper transition hover:bg-plus hover:text-white">
        <Arrow dir="next" />
      </button>
    </div>
  );

  const socials = [
    { href: social.instagram, label: "INSTAGRAM" },
    { href: social.facebook, label: "FACEBOOK" },
    { href: social.tiktok, label: "TIKTOK" },
  ];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.winter}
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index + 1);
        if (e.key === "ArrowRight") go(index - 1);
      }}
    >
      {/* ───────── desktop banner ───────── */}
      <div className="hero-banner relative hidden aspect-[1568/471] w-full lg:block" {...swipe}>
        {/* photo, dissolved into the background on both sides */}
        {photos("40vw", "hero-photo inset-y-0")}

        {/* socials (start edge, vertical) */}
        <nav aria-label={labels.social} className="absolute inset-y-0 start-[3.2%] z-20 flex flex-col items-center justify-center">
          {socials.map((x, i) => (
            <span key={x.label} className="flex flex-col items-center">
              {i > 0 && <span className="my-[1.1vw] h-[1.4vw] w-px bg-ink/25" aria-hidden />}
              <a href={x.href} target="_blank" rel="noopener noreferrer" className="hero-social text-ink/75 transition hover:text-ink">
                {x.label}
              </a>
            </span>
          ))}
        </nav>

        {/* copy */}
        <div className="absolute start-[11.6%] top-[12%] z-20 w-[34%]">{copy}</div>

        {/* brand ring */}
        <div className="absolute end-[7.6%] top-[18%] z-20 w-[8.2%]">
          <BrandRing brands={brands} label={labels.brandsRing} href={collectionHref} className="w-full" />
        </div>

        {/* counter + arrows */}
        {counter("absolute bottom-[6.5%] end-[14.8%] z-20")}
        {arrows("absolute bottom-[6.2%] end-[5%] z-20 gap-[0.8vw]")}

        {/* progress */}
        <div className="absolute inset-x-0 bottom-0 z-20 h-[2px] bg-ink/10" aria-hidden>
          <span
            key={`p-${index}`}
            className={`block h-full bg-plus ${reduced || paused ? "w-full" : "hx-progress"}`}
            style={!reduced ? { animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" } : undefined}
          />
        </div>
      </div>

      {/* ───────── mobile / tablet ───────── */}
      <div className="hero-banner lg:hidden">
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/11]" {...swipe}>
          {photos("100vw", "inset-0")}
          <div className="absolute end-4 top-4 z-20 w-24 rounded-full bg-paper/80 p-1 backdrop-blur sm:w-28">
            <BrandRing brands={brands} label={labels.brandsRing} href={collectionHref} className="w-full" />
          </div>
          <div className="absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/30" aria-hidden>
            <span
              key={`pm-${index}`}
              className={`block h-full bg-plus ${reduced || paused ? "w-full" : "hx-progress"}`}
              style={!reduced ? { animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" } : undefined}
            />
          </div>
        </div>
        <div className="hero-mobile px-5 pb-10 pt-8 sm:px-10">
          {copy}
          <div className="mt-8 flex items-end justify-between">
            {counter("")}
            {arrows("gap-2")}
          </div>
        </div>
      </div>
    </section>
  );
}
