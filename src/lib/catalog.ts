import brandNames from "../../data/brands.json";

/** Static catalog vocabulary shared by the seed script, the storefront and the dashboard. */

export const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;
export const NUMERIC_SIZES = ["40", "41", "42", "43", "44", "45"] as const;

export type SizeType = "clothing" | "jackets" | "pants" | "shoes";

export function sizesFor(type: SizeType): string[] {
  return type === "pants" || type === "shoes" ? [...NUMERIC_SIZES] : [...CLOTHING_SIZES];
}

export const BRAND_NAMES: Record<string, string> = brandNames;

export const COLORS: Record<string, { he: string; ar: string; hex: string }> = {
  black: { he: "שחור", ar: "أسود", hex: "#111111" },
  white: { he: "לבן", ar: "أبيض", hex: "#f5f5f2" },
  navy: { he: "כחול כהה", ar: "كحلي", hex: "#1c2541" },
  blue: { he: "כחול", ar: "أزرق", hex: "#4a6fa5" },
  grey: { he: "אפור", ar: "رمادي", hex: "#8a8d91" },
  beige: { he: "בז'", ar: "بيج", hex: "#d6c3a3" },
  cream: { he: "שמנת", ar: "كريمي", hex: "#efe6d2" },
  green: { he: "ירוק", ar: "أخضر", hex: "#2f6b4f" },
  olive: { he: "זית", ar: "زيتي", hex: "#6b6b3a" },
  brown: { he: "חום", ar: "بني", hex: "#5a3e2b" },
  "grey-brown": { he: "אפור־חום", ar: "رمادي وبني", hex: "#9a8c7a" },
  "grey-orange": { he: "אפור־כתום", ar: "رمادي وبرتقالي", hex: "#c9a27e" },
  multi: { he: "צבעוני", ar: "متعدد الألوان", hex: "#999999" },
};
