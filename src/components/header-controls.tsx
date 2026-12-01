"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useCart } from "./cart-context";
import { Bag, Close, Menu, Moon, Sun } from "./icons";
import type { Locale } from "@/i18n/dictionaries";

const YEAR = 60 * 60 * 24 * 365;

export function ThemeToggle({ labels }: { labels: { light: string; dark: string } }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    document.cookie = `theme=${next ? "dark" : "light"}; path=/; max-age=${YEAR}; samesite=lax`;
    setDark(next);
  };
  const label = dark ? labels.light : labels.dark;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-ink/5"
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const other: Locale = locale === "he" ? "ar" : "he";
  const href = pathname.replace(/^\/(he|ar)(?=\/|$)/, `/${other}`) || `/${other}`;
  return (
    <Link
      href={href}
      hrefLang={other}
      lang={other}
      onClick={() => (document.cookie = `locale=${other}; path=/; max-age=${YEAR}; samesite=lax`)}
      className="rounded-full border border-hairline px-3.5 py-1.5 text-sm font-medium text-ink transition hover:border-ink"
    >
      {label}
    </Link>
  );
}

export function CartButton({ href, label }: { href: string; label: string }) {
  const { count, ready } = useCart();
  return (
    <Link
      href={href}
      aria-label={`${label}${ready && count ? ` (${count})` : ""}`}
      className="relative grid size-10 place-items-center rounded-full text-ink transition hover:bg-ink/5"
    >
      <Bag />
      {ready && count > 0 && (
        <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-plus px-1 text-[11px] font-semibold leading-5 text-plus-ink">
          {count}
        </span>
      )}
    </Link>
  );
}

export function MobileMenu({
  links,
  labels,
}: {
  links: { href: string; label: string }[];
  labels: { open: string; close: string };
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={labels.open}
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-full text-ink lg:hidden"
      >
        <Menu />
      </button>
      {mounted && createPortal(
      <div
        className={`fixed inset-0 z-[60] bg-paper transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
      >
        <div className="flex h-16 items-center justify-end px-4">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={labels.close}
            className="grid size-10 place-items-center rounded-full text-ink"
          >
            <Close />
          </button>
        </div>
        <nav className="px-6 pt-4">
          <ul className="space-y-1">
            {links.map((l, i) => (
              <li
                key={l.href}
                style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
                className={`transition duration-500 ease-out-quint ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
              >
                <Link href={l.href} className="t-h2 block border-b border-hairline py-4 !text-3xl text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>,
      document.body)}
    </>
  );
}

/** Transparent over the homepage hero; solid everywhere else and once the hero is scrolled past. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = /^\/(he|ar)\/?$/.test(pathname);
  const [atTop, setOverHero] = useState(true);
  const overHero = isHome && atTop;
  useEffect(() => {
    if (!isHome) return;
    const on = () => setOverHero(window.scrollY < window.innerHeight - 120);
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [isHome]);
  return (
    <header
      data-overlay={overHero ? "true" : "false"}
      className="hdr sticky top-0 z-40 border-b border-hairline bg-paper/90 backdrop-blur-md"
    >
      {children}
    </header>
  );
}
