import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Locale } from "@/i18n/dictionaries";

const { categories, brands, products, productImages, productColors, cities, heroSlides, sizeGuides, settings } =
  schema;

export const TAGS = { catalog: "catalog", settings: "settings", content: "content" } as const;

/** Cache entries are scoped to the deployment, so a new deploy (e.g. one that ran a data migration)
 *  never serves data cached by the previous one. Admin edits still revalidate by tag instantly. */
const BUILD = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "local";

/* ───────────────────────── settings ───────────────────────── */

export type Settings = {
  fees: { israel: number; jerusalem: number };
  freeDeliveryMinQty: number;
  whatsapp: string;
  whatsappDisplay: string;
  social: { facebook: string; instagram: string; tiktok: string };
  promo: Record<Locale, string>;
  cod: Record<Locale, string>;
  deliveryTitle: Record<Locale, string>;
  defaultTheme: "light" | "dark";
  defaultLocale: Locale;
  unpricedVisible: boolean;
  seo: { titleHe: string; titleAr: string; descHe: string; descAr: string };
  footer: Record<Locale, string>;
  sections?: Partial<Record<"hero" | "categories" | "map" | "sizeGuide" | "trust", boolean>>;
};

export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    const rows = await db.select().from(settings);
    return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Settings;
  },
  ["settings", BUILD],
  { tags: [TAGS.settings], revalidate: 3600 },
);

/* ───────────────────────── catalog ───────────────────────── */

export type ImageRef = { url: string; colorId: number | null };
export type ProductCard = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number | null;
  image: string;
  images: string[];
  colors: number;
  category: string;
};

export function localized<T extends Record<string, unknown>>(row: T, field: string, locale: Locale): string {
  const key = `${field}${locale === "he" ? "He" : "Ar"}` as keyof T;
  return String(row[key] ?? "");
}

export const getCategories = unstable_cache(
  async () => {
    const rows = await db
      .select({
        id: categories.id,
        slug: categories.slug,
        nameHe: categories.nameHe,
        nameAr: categories.nameAr,
        descriptionHe: categories.descriptionHe,
        descriptionAr: categories.descriptionAr,
        image: categories.image,
        sizeType: categories.sizeType,
        count: sql<number>`(select count(*)::int from ${products} p where p.category_id = "categories"."id" and p.enabled)`,
      })
      .from(categories)
      .where(eq(categories.enabled, true))
      .orderBy(asc(categories.sortOrder));
    return rows;
  },
  ["categories", BUILD],
  { tags: [TAGS.catalog], revalidate: 3600 },
);

type RawProduct = {
  id: number;
  slug: string;
  nameHe: string;
  nameAr: string;
  brand: string | null;
  price: number | null;
  categorySlug: string;
  featured: boolean;
};

const productSelect = {
  id: products.id,
  slug: products.slug,
  nameHe: products.nameHe,
  nameAr: products.nameAr,
  brand: brands.name,
  price: products.price,
  categorySlug: categories.slug,
  featured: products.featured,
};

async function attachImages(rows: RawProduct[]) {
  if (!rows.length) return new Map<number, { urls: string[]; colors: number }>();
  const ids = rows.map((r) => r.id);
  const imgs = await db
    .select({ productId: productImages.productId, url: productImages.url })
    .from(productImages)
    .where(inArray(productImages.productId, ids))
    .orderBy(asc(productImages.productId), asc(productImages.sortOrder));
  const colorCounts = await db
    .select({ productId: productColors.productId, n: sql<number>`count(*)::int` })
    .from(productColors)
    .where(inArray(productColors.productId, ids))
    .groupBy(productColors.productId);
  const map = new Map<number, { urls: string[]; colors: number }>();
  for (const id of ids) map.set(id, { urls: [], colors: 0 });
  for (const i of imgs) map.get(i.productId)!.urls.push(i.url);
  for (const c of colorCounts) map.get(c.productId)!.colors = c.n;
  return map;
}

function toCards(rows: RawProduct[], media: Map<number, { urls: string[]; colors: number }>, locale: Locale) {
  return rows.map<ProductCard>((r) => {
    const m = media.get(r.id) ?? { urls: [], colors: 0 };
    return {
      id: r.id,
      slug: r.slug,
      name: locale === "he" ? r.nameHe : r.nameAr,
      brand: r.brand && r.brand !== "—" ? r.brand : "",
      price: r.price,
      image: m.urls[0] ?? "/logo.png",
      images: m.urls,
      colors: m.colors,
      category: r.categorySlug,
    };
  });
}

export const getProductsByCategory = unstable_cache(
  async (categorySlug: string, locale: Locale, limit?: number) => {
    const s = await getSettings();
    const where = [eq(categories.slug, categorySlug), eq(products.enabled, true)];
    if (!s.unpricedVisible) where.push(isNotNull(products.price));
    const q = db
      .select(productSelect)
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .leftJoin(brands, eq(products.brandId, brands.id))
      .where(and(...where))
      .orderBy(sql`${products.featured} desc`, asc(products.sortOrder));
    const rows = limit ? await q.limit(limit) : await q;
    return toCards(rows, await attachImages(rows), locale);
  },
  ["products-by-category", BUILD],
  { tags: [TAGS.catalog, TAGS.settings], revalidate: 3600 },
);

export const getProduct = unstable_cache(
  async (slug: string) => {
    const [p] = await db
      .select({
        id: products.id,
        slug: products.slug,
        sku: products.sku,
        nameHe: products.nameHe,
        nameAr: products.nameAr,
        descriptionHe: products.descriptionHe,
        descriptionAr: products.descriptionAr,
        price: products.price,
        sizes: products.sizes,
        stock: products.stock,
        enabled: products.enabled,
        brand: brands.name,
        categorySlug: categories.slug,
        categoryHe: categories.nameHe,
        categoryAr: categories.nameAr,
        sizeType: categories.sizeType,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .leftJoin(brands, eq(products.brandId, brands.id))
      .where(eq(products.slug, slug))
      .limit(1);
    if (!p || !p.enabled) return null;
    const [colors, imgs] = await Promise.all([
      db.select().from(productColors).where(eq(productColors.productId, p.id)).orderBy(asc(productColors.sortOrder)),
      db.select().from(productImages).where(eq(productImages.productId, p.id)).orderBy(asc(productImages.sortOrder)),
    ]);
    return {
      ...p,
      brand: p.brand && p.brand !== "—" ? p.brand : "",
      colors: colors.map((c) => ({ id: c.id, key: c.colorKey })),
      images: imgs.map((i) => ({ url: i.url, colorId: i.colorId })),
    };
  },
  ["product", BUILD],
  { tags: [TAGS.catalog], revalidate: 3600 },
);

/* ───────────────────────── content ───────────────────────── */

export const getHeroSlides = unstable_cache(
  async () =>
    db.select().from(heroSlides).where(eq(heroSlides.enabled, true)).orderBy(asc(heroSlides.sortOrder)),
  ["hero", BUILD],
  { tags: [TAGS.content], revalidate: 3600 },
);

export const getCities = unstable_cache(
  async () => db.select().from(cities).where(eq(cities.enabled, true)).orderBy(asc(cities.sortOrder)),
  ["cities", BUILD],
  { tags: [TAGS.settings], revalidate: 3600 },
);

export const getSizeGuides = unstable_cache(async () => db.select().from(sizeGuides), ["size-guides", BUILD], {
  tags: [TAGS.content],
  revalidate: 3600,
});
