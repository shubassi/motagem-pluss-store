"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { srcSet, webp } from "@/lib/images";
import { Chevron } from "./icons";

export type Slide = { image: string; title: string; subtitle: string; href: string };

const DURATION = 6500;

/*
  Desktop composition (RTL):  [ title + copy ] [ current photo ] [ next photo, dimmed — click to advance ]
  Mobile: photo full-bleed on top, copy underneath.
  Change of slide: the photo is revealed by a vertical wipe while it settles from a slight zoom;
  title words rise out of a mask. One orchestrated motion, nothing else animates.
*/
export function Hero({
  slides,
  labels,
}: {
  slides: Slide[];
  labels: { shop: string; prev: string; next: string; goTo: string };
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const n = slides.length;

  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (paused || reduced || n < 2) return;
    timer.current = setTimeout(() => go(index + 1), DURATION);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [index, paused, reduced, n, go]);

  // touch swipe
  const startX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (startX.current = e.touches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current === null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    // RTL: swiping right moves forward
    if (Math.abs(dx) > 45) go(index + (dx > 0 ? 1 : -1));
    startX.current = null;
  };

  if (!n) return null;
  const current = slides[index];
  const next = slides[(index + 1) % n];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="MOTAGEM PLUSS"
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index + 1);
        if (e.key === "ArrowRight") go(index - 1);
      }}
    >
      <div className="mx-auto grid max-w-7xl lg:min-h-[min(calc(100svh-6.5rem),54rem)] lg:grid-cols-12 lg:gap-8 lg:px-6 lg:py-10">
        {/* photo */}
        <div
          className="relative aspect-[4/5] overflow-hidden bg-surface sm:aspect-[16/11] lg:order-2 lg:col-span-4 lg:aspect-auto lg:h-full"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {slides.map((s, i) => (
            <figure
              key={s.image + i}
              aria-hidden={i !== index}
              className={`absolute inset-0 ${i === index ? "z-10 hero-wipe-in" : "z-0"}`}
              style={i === index ? undefined : { visibility: i === (index - 1 + n) % n ? "visible" : "hidden" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={webp(s.image, 960)}
                srcSet={srcSet(s.image)}
                sizes="(min-width: 1024px) 34vw, 100vw"
                alt={s.title}
                fetchPriority={i === 0 ? "high" : "auto"}
                loading={i === 0 ? "eager" : "lazy"}
                className={`size-full object-cover ${i === index ? "hero-settle" : ""}`}
              />
            </figure>
          ))}
          {/* progress */}
          <div className="absolute inset-x-4 bottom-4 z-20 flex gap-1.5" role="tablist" aria-label={labels.goTo}>
            {slides.map((s, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${labels.goTo} ${i + 1}: ${s.title}`}
                onClick={() => go(i)}
                className="group h-6 flex-1 py-2.5"
              >
                <span className="block h-[3px] overflow-hidden rounded-full bg-white/45">
                  <span
                    key={i === index ? `on-${index}` : `off-${i}`}
                    className={`block h-full bg-white ${
                      i < index ? "w-full" : i === index ? (reduced || paused ? "w-full" : "hero-progress") : "w-0"
                    }`}
                    style={i === index && !reduced ? { animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" } : undefined}
                  />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* copy */}
        <div className="flex flex-col justify-center px-5 pb-10 pt-8 sm:px-8 lg:order-1 lg:col-span-5 lg:p-0" aria-live="polite">
          <p className="text-sm text-mute">
            {index + 1}/{n}
          </p>
          <h1 key={`t-${index}`} className="font-display mt-3 text-[clamp(3.2rem,9vw,7.5rem)] font-light leading-[0.95] text-ink">
            {current.title.split(" ").map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <span className="hero-rise inline-block" style={{ animationDelay: `${120 + i * 90}ms` }}>
                  {w}
                  {" "}
                </span>
              </span>
            ))}
          </h1>
          <p key={`s-${index}`} className="hero-fade mt-5 max-w-md text-lg text-graphite">
            {current.subtitle}
          </p>
          <div className="mt-9 flex items-center gap-3">
            <Link
              href={current.href}
              className="inline-flex h-13 items-center rounded-full bg-ink px-8 text-base font-semibold text-paper transition hover:bg-plus hover:text-plus-ink"
            >
              {labels.shop}
            </Link>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={labels.prev}
              className="grid size-13 place-items-center rounded-full border border-hairline text-ink transition hover:border-ink"
            >
              <Chevron />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={labels.next}
              className="grid size-13 place-items-center rounded-full border border-hairline text-ink transition hover:border-ink"
            >
              <Chevron className="rotate-180" />
            </button>
          </div>
        </div>

        {/* next preview (desktop) */}
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label={`${labels.next}: ${next.title}`}
          className="group relative hidden overflow-hidden bg-surface lg:order-3 lg:col-span-3 lg:my-16 lg:block"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`n-${index}`}
            src={webp(next.image, 480)}
            alt=""
            loading="lazy"
            className="hero-fade size-full object-cover opacity-55 grayscale transition duration-700 group-hover:opacity-90 group-hover:grayscale-0"
          />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 text-start">
            <span className="font-display block text-2xl text-white">{next.title}</span>
          </span>
        </button>
      </div>
    </section>
  );
}
