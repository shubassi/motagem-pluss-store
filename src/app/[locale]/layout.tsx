import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import "../globals.css";
import { getDictionary, isLocale, type Locale } from "@/i18n/dictionaries";
import { getCategories, getSettings } from "@/lib/data";
import { CartProvider } from "@/components/cart-context";
import { Footer, Header, PromoBar, WhatsAppFloat } from "@/components/site-chrome";

// Rendered per request (theme cookie + live catalog); data is cached with unstable_cache, so this stays fast.
// Nothing touches the database at build time except migrations.
export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2ef" },
    { media: "(prefers-color-scheme: dark)", color: "#19191a" },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const s = await getSettings();
  const title = locale === "he" ? s.seo.titleHe : s.seo.titleAr;
  const description = locale === "he" ? s.seo.descHe : s.seo.descAr;
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return {
    metadataBase: new URL(base),
    title: { default: title, template: `%s | MOTAGEM PLUSS` },
    description,
    alternates: { canonical: `/${locale}`, languages: { he: "/he", ar: "/ar" } },
    openGraph: {
      title,
      description,
      siteName: "MOTAGEM PLUSS",
      locale: locale === "he" ? "he_IL" : "ar",
      type: "website",
      images: [{ url: "/logo.png", width: 1080, height: 1080 }],
    },
    icons: { icon: "/favicon.ico" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const loc = locale as Locale;
  const [settings, categories, cookieStore] = await Promise.all([getSettings(), getCategories(), cookies()]);
  const theme = cookieStore.get("theme")?.value ?? settings.defaultTheme ?? "light";
  const t = getDictionary(loc);

  return (
    <html lang={loc} dir="rtl" className={theme === "dark" ? "dark" : undefined} suppressHydrationWarning>
      <body>
        <CartProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
            {loc === "he" ? "דילוג לתוכן" : "تخطَّ إلى المحتوى"}
          </a>
          <PromoBar text={settings.promo[loc]} />
          <Header locale={loc} t={t} categories={categories} />
          <main id="main">{children}</main>
          <Footer locale={loc} t={t} settings={settings} categories={categories} />
          <WhatsAppFloat number={settings.whatsapp} label={t.whatsappFloat} />
        </CartProvider>
      </body>
    </html>
  );
}
