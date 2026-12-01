"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { srcSet, webp } from "@/lib/images";
import { Facebook, Instagram, PlusMark, TikTok } from "./icons";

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
function BrandRing({ brands, label, size, href }: { brands: string[]; label: string; size: number; href: string }) {
  const text = `${brands.join("  •  ")}  •  `.toUpperCase();
  const id = `ring-${useId().replace(/:/g, "")}`;
  return (
    <Link
      href={href}
      aria-label={label}
      className="group relative grid place-items-center rounded-full"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 200 200" className="hx-spin absolute inset-0 size-full" aria-hidden direction="ltr" style={{ direction: "ltr" }}>
        <defs>
          <path id={id} d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
        </defs>
        <text direction="ltr" className="fill-current text-ink" style={{ fontFamily: '"Heebo Variable", sans-serif', fontWeight: 600, letterSpacing: "0.18em" }} fontSize="12.5">
          <textPath href={`#${id}`} textLength="502" lengthAdjust="spacingAndGlyphs">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="grid size-[58%] place-items-center rounded-full bg-black shadow-[0_14px_40px_-12px_rgba(0,0,0,.6)] transition duration-500 group-hover:scale-105">
        <PlusMark width="38%" height="38%" className="text-plus" strokeWidth={2.6} />
      </span>
    </Link>
  );
}

function Arrow({ dir }: { dir: "prev" | "next" }) {
  // RTL: "next" points left
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
      {dir === "next" ? <path d="M19 12H5m6-6-6 6 6 6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
    </svg>
  );
}

/*
  Campaign hero, split composition (mirrors the reference for RTL):
  [ photo · "winter collection" · brand ring · counter + arrows ]  [ title · rule · copy · two actions ]  [ vertical socials ]
  Mobile: photo on top (ring and label sit on it), copy and controls underneath.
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

  const controls = (
    <div className="flex items-end gap-6">
      <p className="flex items-baseline gap-2 tabular-nums" dir="ltr" aria-live="polite">
        <span className="text-[clamp(2.5rem,3.6vw,3.6rem)] font-light leading-none text-ink">{pad(index + 1)}</span>
        <span className="text-mute">/ {pad(n)}</span>
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label={labels.prev}
          className="grid size-12 place-items-center border border-hairline bg-paper/70 text-ink backdrop-blur transition hover:border-ink"
        >
          <Arrow dir="prev" />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label={labels.next}
          className="grid size-12 place-items-center bg-ink text-paper transition hover:bg-plus hover:text-white"
        >
          <Arrow dir="next" />
        </button>
      </div>
    </div>
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.winter}
      className="relative overflow-hidden bg-paper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index + 1);
        if (e.key === "ArrowRight") go(index - 1);
      }}
    >
      <div className="grid lg:h-[calc(100svh-6.25rem)] lg:min-h-[38rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
        {/* ── copy (start side) ── */}
        <div className="relative order-2 flex flex-col justify-center px-5 pb-10 pt-8 sm:px-10 lg:order-1 lg:pe-12 lg:ps-28 lg:pb-16 lg:pt-10">
          {/* vertical socials, outer edge */}
          <nav aria-label={labels.social} className="absolute inset-y-0 start-8 hidden flex-col items-center justify-center gap-5 lg:flex">
            {[
              { href: social.instagram, label: "Instagram", Icon: Instagram },
              { href: social.facebook, label: "Facebook", Icon: Facebook },
              { href: social.tiktok, label: "TikTok", Icon: TikTok },
            ].map(({ href, label, Icon }, i) => (
              <span key={label} className="flex flex-col items-center gap-5">
                {i > 0 && <span className="h-6 w-px bg-hairline" aria-hidden />}
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-graphite transition hover:text-ink">
                  <Icon width={18} height={18} />
                </a>
              </span>
            ))}
          </nav>

          <div key={`c-${index}`} className="max-w-xl">
            <h1 className="t-display text-ink">
              {s.title.split(" ").map((w, i) => (
                <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                  <span className="hx-rise inline-block" style={{ animationDelay: `${80 + i * 90}ms` }}>
                    {w}
                    {" "}
                  </span>
                </span>
              ))}
            </h1>
            <span className="hx-fade mt-7 block h-[2px] w-14 bg-ink" aria-hidden />
            <p className="hx-fade t-lead mt-7 max-w-md text-graphite">{s.subtitle}</p>
            <div className="hx-fade mt-9 flex flex-wrap gap-3">
              <Link
                href={s.href}
                className="t-ui inline-flex h-14 items-center gap-3 bg-ink px-8 font-semibold text-paper transition hover:bg-plus hover:text-white"
              >
                {labels.shop}
                <Arrow dir="next" />
              </Link>
              <Link
                href={collectionHref}
                className="t-ui inline-flex h-14 items-center border border-ink/30 px-8 font-semibold text-ink transition hover:border-ink"
              >
                {labels.collection}
              </Link>
            </div>
          </div>

          <div className="mt-10 lg:hidden">{controls}</div>
        </div>

        {/* ── photo (end side) ── */}
        <div
          className="relative order-1 aspect-[4/5] overflow-hidden bg-surface sm:aspect-[16/12] lg:order-2 lg:aspect-auto lg:h-full"
          onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (startX.current === null) return;
            const dx = e.changedTouches[0].clientX - startX.current;
            if (Math.abs(dx) > 40) go(index + (dx > 0 ? 1 : -1));
            startX.current = null;
          }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${i === index ? "z-10 opacity-100" : "z-0 opacity-0"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={webp(slide.image, 960)}
                srcSet={srcSet(slide.image)}
                sizes="(min-width:1024px) 54vw, 100vw"
                alt={i === index ? slide.alt : ""}
                fetchPriority={i === 0 ? "high" : "auto"}
                loading={i === 0 ? "eager" : "lazy"}
                className={`size-full object-cover ${i === index && !reduced ? "hx-kenburns" : ""}`}
                style={i === index ? { animationDuration: `${DURATION + 2000}ms` } : undefined}
              />
            </div>
          ))}
          {/* legibility for the label */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(to_top,rgba(0,0,0,.5),rgba(0,0,0,0)_38%)] lg:bg-[linear-gradient(to_bottom,rgba(0,0,0,.45),rgba(0,0,0,0)_30%)]" />

          {/* "winter collection" written on the photo */}
          <p className="absolute bottom-6 start-6 z-30 text-white sm:bottom-8 sm:start-8 lg:bottom-auto lg:start-10 lg:top-10">
            <span className="block text-[clamp(1.6rem,3vw,2.75rem)] font-bold leading-none tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,.35)]">
              {labels.winter}
            </span>
          </p>

          {/* brand ring */}
          <div className="absolute end-5 top-5 z-30 sm:end-8 sm:top-8 lg:end-12 lg:top-14">
            <div className="hidden rounded-full bg-paper/85 p-2 backdrop-blur lg:block">
              <BrandRing brands={brands} label={labels.brandsRing} size={170} href={collectionHref} />
            </div>
            <div className="rounded-full bg-paper/85 p-1.5 backdrop-blur lg:hidden">
              <BrandRing brands={brands} label={labels.brandsRing} size={104} href={collectionHref} />
            </div>
          </div>

          {/* counter + arrows (desktop) */}
          <div className="absolute bottom-10 end-12 z-30 hidden rounded-sm bg-paper/80 px-5 py-4 backdrop-blur lg:block">{controls}</div>

          {/* progress */}
          <div className="absolute inset-x-0 bottom-0 z-30 h-[3px] bg-white/25" aria-hidden>
            <span
              key={`p-${index}`}
              className={`block h-full bg-plus ${reduced || paused ? "w-full" : "hx-progress"}`}
              style={!reduced ? { animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" } : undefined}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
