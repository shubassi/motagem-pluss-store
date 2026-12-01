import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/dictionaries";
import { getCategories, getCities, getHeroSlides, getProductsByCategory, getSettings, getSizeGuides } from "@/lib/data";
import { Hero, type Slide } from "@/components/hero";
import { CategoryShowcase } from "@/components/category-showcase";
import { DeliveryMap, type MapCity } from "@/components/delivery-map";
import { SizeGuide, type Guide } from "@/components/size-guide";
import { PlusMark, WhatsApp } from "@/components/icons";

export const revalidate = 3600;

function pickDiverse<T extends { brand: string; id: number }>(list: T[], n: number): T[] {
  const seen = new Set<string>();
  const first: T[] = [];
  const rest: T[] = [];
  for (const p of list) (p.brand && !seen.has(p.brand) ? (seen.add(p.brand), first) : rest).push(p);
  return [...first, ...rest].slice(0, n);
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const t = getDictionary(locale);
  const he = locale === "he";

  const [settings, cats, slidesRaw, cityRows, guideRows] = await Promise.all([
    getSettings(),
    getCategories(),
    getHeroSlides(),
    getCities(),
    getSizeGuides(),
  ]);
  // Showcase a varied mix: one product per brand first, featured products first.
  const products = Object.fromEntries(
    await Promise.all(
      cats.map(async (c) => [c.slug, pickDiverse(await getProductsByCategory(c.slug, locale), 8)] as const),
    ),
  );
  const show = { hero: true, categories: true, map: true, sizeGuide: true, trust: true, ...settings.sections };

  const catBySlug = new Map(cats.map((c) => [c.slug, c]));
  const slides: Slide[] = slidesRaw.map((s) => {
    const slug = s.ctaHref.match(/category\/([\w-]+)/)?.[1];
    const cat = slug ? catBySlug.get(slug) : undefined;
    const title = (he ? s.titleHe : s.titleAr) || (cat ? (he ? cat.nameHe : cat.nameAr) : "MOTAGEM PLUSS");
    const subtitle = (he ? s.subtitleHe : s.subtitleAr) || (cat ? (he ? cat.descriptionHe : cat.descriptionAr) : "");
    const href = s.ctaHref.startsWith("/") ? `/${locale}${s.ctaHref === "/" ? "" : s.ctaHref}` : s.ctaHref;
    return { image: s.image, title, subtitle, href };
  });

  const mapCities: MapCity[] = cityRows
    .filter((c) => c.lat && c.lng)
    .map((c) => ({
      id: c.id,
      name: he ? c.nameHe : c.nameAr,
      region: c.region,
      lat: Number(c.lat),
      lng: Number(c.lng),
      fee: c.fee,
      showOnMap: c.showOnMap,
    }));

  const guides: Guide[] = guideRows.map((g) => ({
    type: g.type,
    columns: g.columns,
    rows: g.rows,
    instructions: (he ? g.instructionsHe : g.instructionsAr) || t.size.instructions[g.type],
    illustration: g.illustration,
  }));

  const minQty = settings.freeDeliveryMinQty;
  const trust = [t.trust.whatsapp, t.trust.home, t.trust.free, t.trust.easy, t.trust.service];

  return (
    <>
      {show.hero && <Hero slides={slides} labels={t.hero} />}

      {show.categories && (
        <CategoryShowcase
          locale={locale}
          labels={t.categories}
          products={products}
          cats={cats.map((c) => ({
            slug: c.slug,
            name: he ? c.nameHe : c.nameAr,
            description: he ? c.descriptionHe : c.descriptionAr,
            count: c.count,
          }))}
        />
      )}

      {show.map && (
        <section id="delivery" aria-labelledby="delivery-title" className="scroll-mt-24 bg-surface py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 id="delivery-title" className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-[1.02] text-ink">
                {settings.deliveryTitle[locale]}
              </h2>
              <p className="mt-5 text-lg text-graphite">{t.map.lead}</p>
            </div>
            <div className="mt-12">
              <DeliveryMap
                cities={mapCities}
                fees={settings.fees}
                labels={{ israel: t.map.israel, jerusalem: t.map.jerusalem, westBank: t.map.westBank, feeVaries: t.map.feeVaries, free: he ? `משלוח חינם מ־${minQty} פריטים` : `توصيل مجاني من ${minQty} قطع` }}
              />
            </div>
          </div>
        </section>
      )}

      {show.sizeGuide && (
        <section id="size-guide" aria-labelledby="size-title" className="scroll-mt-24 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 id="size-title" className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-light leading-none text-ink">
              {t.size.title}
            </h2>
            <p className="mt-5 max-w-xl text-lg text-graphite">{t.size.lead}</p>
            <div className="mt-10">
              <SizeGuide guides={guides} labels={t.size} locale={locale} />
            </div>
          </div>
        </section>
      )}

      {show.trust && (
        <section aria-labelledby="trust-title" className="border-t border-hairline py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 id="trust-title" className="text-lg font-medium text-mute">
                {t.trust.title}
              </h2>
              <p className="font-display mt-4 text-[clamp(2.4rem,5.4vw,4.5rem)] font-light leading-[1.05] text-ink">
                {settings.cod[locale]}
              </p>
              <p className="mt-6 max-w-md text-lg text-graphite">{t.trust.cod.d}</p>
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-9 inline-flex h-13 items-center gap-2.5 rounded-full bg-[#25D366] px-7 font-semibold text-white transition hover:brightness-95"
              >
                <WhatsApp /> {t.whatsappFloat}
              </a>
            </div>
            <ul className="lg:col-span-6">
              {trust.map((item) => (
                <li key={item.t} className="flex gap-4 border-b border-hairline py-6 first:pt-0">
                  <PlusMark width={16} height={16} className="mt-1.5 shrink-0 text-plus" />
                  <div>
                    <h3 className="text-lg font-semibold text-ink">{item.t}</h3>
                    <p className="mt-1 text-graphite">{item.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
