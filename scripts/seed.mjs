// One-time seed for an empty database. Every step checks before inserting, so it is safe to re-run.
import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";

const read = (p) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url), "utf8"));

const CLOTHING = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const NUMERIC = ["40", "41", "42", "43", "44", "45"];
const sizesFor = (t) => (t === "pants" || t === "shoes" ? NUMERIC : CLOTHING);

export async function seed(sql) {
  const site = read("site.json");
  const brandNames = read("brands.json");

  // ── settings (only missing keys are added; admin edits are never overwritten)
  for (const [key, value] of Object.entries(site.settings)) {
    await sql`insert into settings (key, value) values (${key}, ${JSON.stringify(value)}::jsonb) on conflict (key) do nothing`;
  }

  // ── admin account from environment variables (first deploy only)
  const [{ count: adminCount }] = await sql`select count(*)::int as count from admins`;
  if (adminCount === 0 && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await sql`insert into admins (email, password_hash) values (${process.env.ADMIN_EMAIL.toLowerCase().trim()}, ${hash})`;
    console.log("[seed] admin account created");
  }

  const [{ count: catCount }] = await sql`select count(*)::int as count from categories`;
  if (catCount > 0) {
    console.log("[seed] catalog already present — skipping catalog seed");
    return;
  }

  await sql.begin(async (tx) => {
    // ── categories
    const catIds = {};
    const catSize = {};
    for (const [i, c] of site.categories.entries()) {
      const [row] = await tx`
        insert into categories (slug, name_he, name_ar, description_he, description_ar, image, size_type, sort_order)
        values (${c.slug}, ${c.he}, ${c.ar}, ${c.descHe}, ${c.descAr}, ${c.image}, ${c.sizeType}, ${i})
        returning id`;
      catIds[c.slug] = row.id;
      catSize[c.slug] = c.sizeType;
    }

    // ── size guides (column headers only — measurement values are entered by the admin)
    for (const [type, cols] of Object.entries(site.sizeGuides)) {
      const columns = cols.map(([key, he, ar]) => ({ key, he, ar }));
      const rows = sizesFor(type).map((size) => ({ size, values: Object.fromEntries(columns.map((c) => [c.key, ""])) }));
      await tx`insert into size_guides (type, columns, rows) values (${type}, ${JSON.stringify(columns)}::jsonb, ${JSON.stringify(rows)}::jsonb) on conflict (type) do nothing`;
    }

    // ── brands
    const brandIds = {};
    for (const [slug, name] of Object.entries(brandNames)) {
      const [row] = await tx`insert into brands (slug, name) values (${slug}, ${name}) returning id`;
      brandIds[slug] = row.id;
    }

    // ── cities
    const { cities } = read("cities.json");
    for (const [i, c] of cities.entries()) {
      await tx`
        insert into cities (name_he, name_ar, region, fee, lat, lng, show_on_map, sort_order)
        values (${c.he}, ${c.ar}, ${c.region}, ${c.fee ?? null}, ${String(c.lat)}, ${String(c.lng)}, ${c.map !== false}, ${i})`;
    }

    // ── products (prices are null until the owner sets them)
    const products = read("products.seed.json");
    const catLabel = Object.fromEntries(site.categories.map((c) => [c.slug, { he: c.he, ar: c.ar }]));
    for (const [i, p] of products.entries()) {
      const brand = brandNames[p.brand];
      const known = p.brand !== "unknown";
      const nameHe = known ? `${brand} – ${catLabel[p.category].he}` : catLabel[p.category].he;
      const nameAr = known ? `${catLabel[p.category].ar} ${brand}` : catLabel[p.category].ar;
      const sku = `MP-${p.slug.toUpperCase()}`;
      const [row] = await tx`
        insert into products (slug, sku, category_id, brand_id, name_he, name_ar, price, sizes, needs_review, sort_order)
        values (${p.slug}, ${sku}, ${catIds[p.category]}, ${brandIds[p.brand]}, ${nameHe}, ${nameAr}, ${null},
                ${JSON.stringify(sizesFor(catSize[p.category]))}::jsonb, ${p.needsReview}, ${i})
        returning id`;
      let order = 0;
      if (p.variants.length) {
        for (const [vi, v] of p.variants.entries()) {
          const [color] = await tx`insert into product_colors (product_id, color_key, sort_order) values (${row.id}, ${v.color}, ${vi}) returning id`;
          for (const url of v.images) {
            await tx`insert into product_images (product_id, color_id, url, sort_order) values (${row.id}, ${color.id}, ${"/" + url}, ${order++})`;
          }
        }
      } else {
        for (const url of p.images) {
          await tx`insert into product_images (product_id, url, sort_order) values (${row.id}, ${"/" + url}, ${order++})`;
        }
      }
    }

    // ── hero slides (supplied product photos only)
    const slides = [
      ["/products/lacoste-tracksuits-14/lacoste.jpg", "/category/tracksuits"],
      ["/products/burberry-jackets-03/burberry.jpg", "/category/jackets"],
      ["/products/hermes-shoes-06/hermes.jpg", "/category/shoes"],
      ["/products/diesel-pants-05/diesel.jpg", "/category/pants"],
    ];
    for (const [i, [image, href]] of slides.entries()) {
      await tx`insert into hero_slides (image, cta_href, sort_order) values (${image}, ${href}, ${i})`;
    }
  });
  console.log("[seed] catalog seeded");
}
