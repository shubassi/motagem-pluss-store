import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/dictionaries";
import {
  getCategories,
  getCities,
  getHeroSlides,
  getProductsByCategory,
  getSettings,
  getSizeGuides,
  type ProductCard,
} from "@/lib/data";
import { Hero, type Slide } from "@/components/hero";
import { CategoryRow } from "@/components/category-rows";
import { DeliveryMap, type MapCity } from "@/components/delivery-map";
import { SizeGuide, type Guide } from "@/components/size-guide";
import { PlusMark, WhatsApp } from "@/components/icons";

/** One product per brand first, so each row opens with variety; the rest follow in admin order. */
function pickDiverse(list: ProductCard[], n: number): ProductCard[] {
  const seen = new Set<string>();
  const first: ProductCard[] = [];
  const rest: ProductCard[] = [];
  for (const p of list) (p.brand && !seen.has(p.brand) ? (seen.add(p.brand), first) : rest).push(p);
  return [...first, ...rest].slice(0, n);
}

/* Permanent map labels are placed so neighbouring towns don't collide (keyed by the seeded Hebrew name).
   Cities not listed keep a label on top; "none" shows the pin with a label on hover/tap only. */
const LABEL_DIR: Record<string, MapCity["labelDir"]> = {
  "ירושלים": "right",
  "רמאללה": "top",
  "אל-בירה": "none",
  "בית לחם": "bottom",
  "חברון": "bottom",
  "שכם": "right",
  "ג'נין": "right",
  "טולכרם": "right",
  "קלקיליה": "bottom",
  "יריחו": "right",
  "סלפית": "right",
  "טובאס": "right",
  "תל אביב-יפו": "left",
  "חיפה": "left",
  "נתניה": "left",
  "אשדוד": "left",
  "אשקלון": "left",
  "באר שבע": "bottom",
  "נצרת": "top",
  "עכו": "left",
  "לוד": "bottom",
  "רמלה": "left",
  "טבריה": "right",
  "אום אל-פחם": "top",
  "רהט": "left",
};
const MAJOR = new Set(["ירושלים", "רמאללה", "תל אביב-יפו", "חיפה", "באר שבע", "שכם", "חברון", "בית לחם"]);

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
  const allByCat = Object.fromEntries(
    await Promise.all(cats.map(async (c) => [c.slug, await getProductsByCategory(c.slug, locale)] as const)),
  );
  const show = { hero: true, categories: true, map: true, sizeGuide: true, trust: true, ...settings.sections };

  /* hero: each slide = the admin's chosen photo + two companions from the same category (real products) */
  const catBySlug = new Map(cats.map((c) => [c.slug, c]));
  const slides: Slide[] = slidesRaw.map((s) => {
    const slug = s.ctaHref.match(/category\/([\w-]+)/)?.[1];
    const cat = slug ? catBySlug.get(slug) : undefined;
    const title = (he ? s.titleHe : s.titleAr) || (cat ? (he ? cat.nameHe : cat.nameAr) : "MOTAGEM PLUSS");
    const subtitle = (he ? s.subtitleHe : s.subtitleAr) || (cat ? (he ? cat.descriptionHe : cat.descriptionAr) : "");
    const href = s.ctaHref.startsWith("/") ? `/${locale}${s.ctaHref === "/" ? "" : s.ctaHref}` : s.ctaHref;
    return {
      image: s.image,
      title,
      subtitle,
      href,
      alt: title,
    };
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
      labelDir: LABEL_DIR[c.nameHe] ?? "top",
      major: MAJOR.has(c.nameHe),
    }));

  const guides: Guide[] = guideRows.map((g) => ({
    type: g.type,
    columns: g.columns,
    rows: g.rows,
    instructions: (he ? g.instructionsHe : g.instructionsAr) || t.size.instructions[g.type],
    illustration: g.illustration,
  }));

  // The brand ring names the labels we carry most, from the real catalog.
  const brandCount = new Map<string, number>();
  for (const list of Object.values(allByCat)) for (const p of list) if (p.brand) brandCount.set(p.brand, (brandCount.get(p.brand) ?? 0) + 1);
  const ringBrands = [...brandCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([b]) => b);

  const minQty = settings.freeDeliveryMinQty;
  const trust = [t.trust.whatsapp, t.trust.home, t.trust.free, t.trust.easy, t.trust.service];
  const rowLabels = {
    viewAll: t.categories.viewAll,
    items: t.categories.itemsWord,
    priceSoon: t.product.priceSoon,
    prev: t.categories.prev,
    next: t.categories.next,
    empty: t.categories.empty,
    colors: t.categories.colors,
  };

  return (
    <>
      {show.hero && slides.length > 0 && (
        <Hero
          slides={slides}
          brands={ringBrands}
          social={settings.social}
          collectionHref={`/${locale}#categories`}
          labels={t.hero}
        />
      )}

      {show.categories && (
        <div id="categories" className="scroll-mt-16">
          {cats.map((c) => (
            <CategoryRow
              key={c.slug}
              locale={locale}
              labels={rowLabels}
              products={pickDiverse(allByCat[c.slug] ?? [], 14)}
              cat={{
                slug: c.slug,
                name: he ? c.nameHe : c.nameAr,
                description: he ? c.descriptionHe : c.descriptionAr,
                count: c.count,
              }}
            />
          ))}
        </div>
      )}

      {show.map && (
        <section id="delivery" aria-labelledby="delivery-title" className="scroll-mt-16 border-y border-hairline">
          <DeliveryMap
            cities={mapCities}
            fees={settings.fees}
            labels={{
              title: settings.deliveryTitle[locale],
              lead: t.map.lead,
              israel: t.map.israel,
              jerusalem: t.map.jerusalem,
              westBank: t.map.westBank,
              feeVaries: t.map.feeVaries,
              free: he ? `משלוח חינם בהזמנה של ${minQty} פריטים ומעלה` : `توصيل مجاني عند طلب ${minQty} قطع أو أكثر`,
            }}
          />
        </section>
      )}

      {show.sizeGuide && (
        <section id="size-guide" aria-labelledby="size-title" className="scroll-mt-16 py-20 sm:py-28">
          <div className="px-4 sm:px-10 lg:px-16">
            <div className="mx-auto max-w-[110rem]">
              <h2 id="size-title" className="t-h2 text-ink">
                {t.size.title}
              </h2>
              <p className="t-lead mt-4 max-w-xl text-graphite">{t.size.lead}</p>
              <div className="mt-10">
                <SizeGuide guides={guides} labels={t.size} locale={locale} />
              </div>
            </div>
          </div>
        </section>
      )}

      {show.trust && (
        <section aria-labelledby="trust-title" className="bg-surface py-20 sm:py-28">
          <div className="mx-auto grid max-w-[110rem] gap-12 px-4 sm:px-10 lg:grid-cols-12 lg:px-16">
            <div className="lg:col-span-6">
              <h2 id="trust-title" className="t-ui text-mute">
                {t.trust.title}
              </h2>
              <p className="t-h2 mt-4 !text-[clamp(2.4rem,5vw,4.6rem)] text-ink">{settings.cod[locale]}</p>
              <p className="t-lead mt-6 max-w-md text-graphite">{t.trust.cod.d}</p>
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="t-ui mt-9 inline-flex h-14 items-center gap-2.5 rounded-full bg-[#25D366] px-8 font-semibold text-white transition hover:brightness-95"
              >
                <WhatsApp /> {t.whatsappFloat}
              </a>
            </div>
            <ul className="lg:col-span-6">
              {trust.map((item) => (
                <li key={item.t} className="flex gap-4 border-b border-hairline py-6 first:pt-0">
                  <PlusMark width={16} height={16} className="mt-1.5 shrink-0 text-plus" />
                  <div>
                    <h3 className="t-h3 text-ink">{item.t}</h3>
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
