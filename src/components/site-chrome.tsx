import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n/dictionaries";
import type { Settings } from "@/lib/data";
import { Logo } from "./logo";
import { CartButton, LanguageSwitch, MobileMenu, ThemeToggle } from "./header-controls";
import { Facebook, Instagram, PlusMark, TikTok, WhatsApp } from "./icons";

type Cat = { slug: string; nameHe: string; nameAr: string };

export function PromoBar({ text }: { text: string }) {
  return (
    <div className="bg-ink text-paper">
      <p className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 py-2 text-center text-[13px] font-medium sm:text-sm">
        <PlusMark width={12} height={12} className="shrink-0 text-plus" />
        {text}
      </p>
    </div>
  );
}

export function Header({
  locale,
  t,
  categories,
}: {
  locale: Locale;
  t: Dictionary;
  categories: Cat[];
}) {
  const catLinks = categories.map((c) => ({
    href: `/${locale}/category/${c.slug}`,
    label: locale === "he" ? c.nameHe : c.nameAr,
  }));
  const extra = [
    { href: `/${locale}#size-guide`, label: t.nav.sizeGuide },
    { href: `/${locale}#delivery`, label: t.nav.delivery },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <MobileMenu
          links={[...catLinks, ...extra]}
          labels={{ open: t.nav.categories, close: locale === "he" ? "סגירה" : "إغلاق" }}
        />
        <Link href={`/${locale}`} aria-label={t.nav.home} className="shrink-0">
          <Logo width={132} />
        </Link>
        <nav aria-label={t.nav.categories} className="hidden flex-1 lg:block">
          <ul className="flex items-center justify-center gap-7 text-[15px]">
            {catLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-graphite transition hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto flex items-center gap-1 lg:ms-0">
          <LanguageSwitch locale={locale} label={t.langSwitch} />
          <ThemeToggle labels={t.theme} />
          <CartButton href={`/${locale}/order`} label={t.nav.cart} />
        </div>
      </div>
    </header>
  );
}

export function WhatsAppFloat({ number, label }: { number: string; label: string }) {
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group fixed bottom-5 end-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.65)] transition hover:scale-105 sm:px-5"
    >
      <WhatsApp width={26} height={26} />
      <span className="hidden text-sm font-semibold sm:inline">{label}</span>
    </a>
  );
}

export function Footer({ locale, t, settings, categories }: { locale: Locale; t: Dictionary; settings: Settings; categories: Cat[] }) {
  const social = [
    { href: `https://wa.me/${settings.whatsapp}`, label: "WhatsApp", Icon: WhatsApp },
    { href: settings.social.instagram, label: "Instagram", Icon: Instagram },
    { href: settings.social.facebook, label: "Facebook", Icon: Facebook },
    { href: settings.social.tiktok, label: "TikTok", Icon: TikTok },
  ];
  return (
    <footer className="mt-24 border-t border-hairline">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo width={170} />
          <p className="mt-4 text-graphite">{settings.footer[locale]}</p>
          <p className="mt-4 font-medium text-ink">{settings.cod[locale]}</p>
        </div>
        <nav aria-label={t.nav.categories}>
          <h2 className="font-display text-xl text-ink">{t.nav.categories}</h2>
          <ul className="mt-4 space-y-2.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${locale}/category/${c.slug}`} className="text-graphite transition hover:text-ink">
                  {locale === "he" ? c.nameHe : c.nameAr}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-xl text-ink">{t.footer.contact}</h2>
          <a
            href={`https://wa.me/${settings.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="mt-4 inline-block text-lg font-medium text-ink"
          >
            {settings.whatsappDisplay}
          </a>
          <h2 className="font-display mt-8 text-xl text-ink">{t.footer.follow}</h2>
          <ul className="mt-4 flex gap-2">
            {social.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid size-11 place-items-center rounded-full border border-hairline text-ink transition hover:border-ink"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="border-t border-hairline px-4 py-6 text-center text-sm text-mute">
        © {new Date().getFullYear()} MOTAGEM PLUSS · {t.footer.rights}
      </p>
    </footer>
  );
}
