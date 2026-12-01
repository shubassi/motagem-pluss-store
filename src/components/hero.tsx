"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { srcSet, webp } from "@/lib/images";
import { Chevron } from "./icons";

export type Slide = {
  /** [main, companion, companion] — all supplied product photos of the slide's category */
  images: string[];
  title: string;
  subtitle: string;
  href: string;
  alt: string;
};

const DURATION = 7000;

/*
  Full-screen campaign hero.
  Desktop: a triptych — three portrait photos side by side, edge to edge (portrait photos fill the
  height without stretching). On change, the three panels are revealed by staggered vertical wipes
  while the photos slowly settle (Ken Burns). Chapters (category names) run along the bottom with
  their own progress lines.
  Mobile: one portrait photo fills the screen; swipe between chapters; progress at the top.
*/
export function Hero({
  slides,
  labels,
}: {
  slides: Slide[];
  labels: { shop: string; prev: string; next: string; goTo: string; viewAll?: string };
}) {
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const n = slides.length;

  const go = useCallback(
    (i: number) => {
      setIndex((cur) => {
        const next = ((i % n) + n) % n;
        if (next !== cur) setPrev(cur);
        return next;
      });
    },
    [n],
  );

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

  // Pause when the tab is hidden
  useEffect(() => {
    const on = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  const startX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (startX.current = e.touches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startX.current === null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) > 40) go(index + (dx > 0 ? 1 : -1)); // RTL: swipe right = next
    startX.current = null;
  };

  if (!n) return null;
  const s = slides[index];

  const layers = (render: (slide: Slide, active: boolean, i: number) => React.ReactNode) =>
    slides.map((slide, i) => {
      const active = i === index;
      const visible = active || i === prev;
      if (!visible) return null;
      return (
        <div key={i} className={`absolute inset-0 ${active ? "z-10" : "z-0"}`} aria-hidden={!active}>
          {render(slide, active, i)}
        </div>
      );
    });

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.goTo}
      className="relative isolate -mt-16 h-[calc(100svh-2.25rem)] min-h-[34rem] overflow-hidden bg-black text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index + 1);
        if (e.key === "ArrowRight") go(index - 1);
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── photos: mobile (single) ── */}
      <div className="absolute inset-0 md:hidden">
        {layers((slide, active, i) => (
          <div className={`absolute inset-0 overflow-hidden ${active && prev !== null ? "hx-wipe" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={webp(slide.images[0], 960)}
              alt={active ? slide.alt : ""}
              fetchPriority={i === 0 ? "high" : "auto"}
              className={`size-full object-cover ${active && !reduced ? "hx-kenburns" : ""}`}
              style={active ? { animationDuration: `${DURATION + 1500}ms` } : undefined}
            />
          </div>
        ))}
      </div>

      {/* ── photos: desktop triptych ── */}
      <div className="absolute inset-0 hidden md:block">
        {layers((slide, active, i) => (
          <div className="grid h-full grid-cols-[1fr_1.18fr_1fr] gap-px bg-black">
            {[1, 0, 2].map((imgIdx, panel) => {
              const src = slide.images[imgIdx] ?? slide.images[0];
              return (
                <div
                  key={panel}
                  className={`relative overflow-hidden ${active && prev !== null ? "hx-wipe" : ""}`}
                  style={active && prev !== null ? { animationDelay: `${panel * 140}ms` } : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={webp(src, 960)}
                    srcSet={srcSet(src)}
                    sizes="38vw"
                    alt={active && panel === 1 ? slide.alt : ""}
                    fetchPriority={i === 0 && panel === 1 ? "high" : "auto"}
                    className={`size-full object-cover ${active && !reduced ? "hx-kenburns" : ""}`}
                    style={active ? { animationDuration: `${DURATION + 1500}ms`, animationDelay: `${panel * 140}ms` } : undefined}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* legibility: top for the header, bottom for the copy */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(to_bottom,rgba(0,0,0,.55)_0%,rgba(0,0,0,0)_22%,rgba(0,0,0,0)_45%,rgba(0,0,0,.72)_100%)]" />

      {/* mobile progress (top) */}
      <div className="absolute inset-x-5 top-20 z-30 flex gap-1.5 md:hidden" aria-hidden>
        {slides.map((_, i) => (
          <span key={i} className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/30">
            <span
              key={i === index ? `m-${index}` : `mo-${i}`}
              className={`block h-full bg-white ${i < index ? "w-full" : i === index ? (reduced || paused ? "w-full" : "hx-progress") : "w-0"}`}
              style={i === index && !reduced ? { animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" } : undefined}
            />
          </span>
        ))}
      </div>

      {/* copy */}
      <div className="absolute inset-x-0 bottom-0 z-30 px-5 pb-8 sm:px-10 md:pb-28 lg:px-16" aria-live="polite">
        <div className="mx-auto max-w-[110rem]">
          <h1 key={`t-${index}`} className="t-display max-w-[14ch] text-white">
            {s.title.split(" ").map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <span className="hx-rise inline-block" style={{ animationDelay: `${200 + i * 90}ms` }}>
                  {w}
                  {" "}
                </span>
              </span>
            ))}
          </h1>
          <p key={`s-${index}`} className="hx-fade t-lead mt-4 max-w-md text-white/85 md:mt-6">
            {s.subtitle}
          </p>
          <div className="mt-7 flex items-center gap-3 md:mt-9">
            <Link
              href={s.href}
              className="t-ui inline-flex h-12 items-center rounded-full bg-white px-8 font-semibold text-black transition hover:bg-plus hover:text-white md:h-14 md:px-10"
            >
              {labels.shop}
            </Link>
            <div className="hidden gap-2 md:flex">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label={labels.prev}
                className="grid size-12 place-items-center rounded-full border border-white/40 text-white backdrop-blur-sm transition hover:border-white hover:bg-white/10 md:size-14"
              >
                <Chevron />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label={labels.next}
                className="grid size-12 place-items-center rounded-full border border-white/40 text-white backdrop-blur-sm transition hover:border-white hover:bg-white/10 md:size-14"
              >
                <Chevron className="rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* desktop chapters (bottom) */}
      <div className="absolute inset-x-0 bottom-0 z-30 hidden px-10 pb-7 md:block lg:px-16">
        <ol className="mx-auto grid max-w-[110rem] gap-6" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {slides.map((slide, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`${labels.goTo} ${i + 1}: ${slide.title}`}
                aria-current={i === index}
                className={`group block w-full text-start transition ${i === index ? "text-white" : "text-white/55 hover:text-white"}`}
              >
                <span className="block h-px overflow-hidden bg-white/25">
                  <span
                    key={i === index ? `d-${index}` : `do-${i}`}
                    className={`block h-full bg-white ${i === index ? (reduced || paused ? "w-full" : "hx-progress") : "w-0"}`}
                    style={i === index && !reduced ? { animationDuration: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" } : undefined}
                  />
                </span>
                <span className="t-ui mt-3 flex items-baseline gap-3">
                  <span className="tabular-nums text-white/50">{i + 1}</span>
                  {slide.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
