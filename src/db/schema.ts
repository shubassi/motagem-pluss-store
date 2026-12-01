import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/** Delivery classification of a city. Pricing for "israel" and "jerusalem" comes from settings;
 *  "west_bank" cities each carry their own fee. */
export const regionEnum = pgEnum("region", ["israel", "jerusalem", "west_bank"]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

/** Which size system a category uses. */
export const sizeTypeEnum = pgEnum("size_type", ["clothing", "jackets", "pants", "shoes"]);

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  nameHe: text("name_he").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionHe: text("description_he").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  image: text("image"),
  sizeType: sizeTypeEnum("size_type").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  enabled: boolean("enabled").notNull().default(true),
});

export const brands = pgTable("brands", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    sku: text("sku").notNull().unique(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    brandId: integer("brand_id").references(() => brands.id, { onDelete: "set null" }),
    nameHe: text("name_he").notNull().default(""),
    nameAr: text("name_ar").notNull().default(""),
    descriptionHe: text("description_he").notNull().default(""),
    descriptionAr: text("description_ar").notNull().default(""),
    /** Price in whole shekels. null = not priced yet (cannot be ordered). */
    price: integer("price"),
    sizes: jsonb("sizes").$type<string[]>().notNull().default([]),
    /** Per-size stock, e.g. {"M": 3}. Missing key = unlimited / not tracked. */
    stock: jsonb("stock").$type<Record<string, number>>().notNull().default({}),
    enabled: boolean("enabled").notNull().default(true),
    featured: boolean("featured").notNull().default(false),
    needsReview: boolean("needs_review").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("products_category_idx").on(t.categoryId), index("products_brand_idx").on(t.brandId)],
);

/** A colour option of a product. Products with a single colour have no rows here. */
export const productColors = pgTable("product_colors", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  colorKey: text("color_key").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const productImages = pgTable(
  "product_images",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    colorId: integer("color_id").references(() => productColors.id, { onDelete: "set null" }),
    /** Public path or absolute URL of the original file. Files are never deleted by the app. */
    url: text("url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("product_images_product_idx").on(t.productId)],
);

export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  nameHe: text("name_he").notNull(),
  nameAr: text("name_ar").notNull(),
  region: regionEnum("region").notNull(),
  /** Only used for west_bank cities. null = not configured => not selectable. */
  fee: integer("fee"),
  lat: text("lat"),
  lng: text("lng"),
  showOnMap: boolean("show_on_map").notNull().default(true),
  enabled: boolean("enabled").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const heroSlides = pgTable("hero_slides", {
  id: serial("id").primaryKey(),
  image: text("image").notNull(),
  titleHe: text("title_he").notNull().default(""),
  titleAr: text("title_ar").notNull().default(""),
  subtitleHe: text("subtitle_he").notNull().default(""),
  subtitleAr: text("subtitle_ar").notNull().default(""),
  ctaHref: text("cta_href").notNull().default("/"),
  sortOrder: integer("sort_order").notNull().default(0),
  enabled: boolean("enabled").notNull().default(true),
});

/** Size guide tables. rows: [{ size: "M", values: { chest: "", length: "" } }] — values are entered
 *  by the admin; nothing is invented. */
export const sizeGuides = pgTable("size_guides", {
  id: serial("id").primaryKey(),
  type: sizeTypeEnum("type").notNull().unique(),
  columns: jsonb("columns").$type<{ key: string; he: string; ar: string }[]>().notNull().default([]),
  rows: jsonb("rows").$type<{ size: string; values: Record<string, string> }[]>().notNull().default([]),
  instructionsHe: text("instructions_he").notNull().default(""),
  instructionsAr: text("instructions_ar").notNull().default(""),
  illustration: text("illustration"),
});

/** Key/value store for site settings (fees, contact, social links, promo texts, SEO...). */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    /** Client-generated key so a double click / retry never creates a second order. */
    idempotencyKey: text("idempotency_key").notNull(),
    status: orderStatusEnum("status").notNull().default("pending"),
    locale: text("locale").notNull().default("he"),
    customerName: text("customer_name").notNull(),
    address: text("address").notNull(),
    region: regionEnum("region").notNull(),
    cityId: integer("city_id").references(() => cities.id, { onDelete: "set null" }),
    cityName: text("city_name").notNull(),
    phone: text("phone").notNull(),
    notes: text("notes").notNull().default(""),
    totalQuantity: integer("total_quantity").notNull(),
    subtotal: integer("subtotal").notNull(),
    deliveryFee: integer("delivery_fee").notNull(),
    freeDelivery: boolean("free_delivery").notNull(),
    total: integer("total").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("orders_idem_idx").on(t.idempotencyKey), index("orders_phone_idx").on(t.phone)],
);

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  /** Snapshot fields: the order keeps what the customer saw even if the product changes later. */
  sku: text("sku").notNull(),
  productName: text("product_name").notNull(),
  brandName: text("brand_name").notNull(),
  image: text("image").notNull(),
  size: text("size").notNull(),
  colorKey: text("color_key"),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
