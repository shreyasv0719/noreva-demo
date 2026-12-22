import type { Product } from "./products";

/** Keep unknown legacy entries so a temporary catalogue outage cannot erase a save. */
export function migrateWishlist(entries: string[], localProducts: Product[]): string[] {
  const byId = new Map(localProducts.map((product) => [product.id, product.slug]));
  return [...new Set(entries.map((entry) => byId.get(entry) ?? entry))];
}

export function matchesWishlistEntry(entry: string, product: Pick<Product, "id" | "slug">): boolean {
  return entry === product.slug || entry === product.id;
}

/** Resolve every displayed line against the current catalogue, including older cart IDs. */
export function resolveCartProducts<T extends { slug: string; quantity: number }>(
  cart: T[],
  products: Product[]
): { item: T; product: Product | null }[] {
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  return cart.map((item) => ({ item, product: bySlug.get(item.slug) ?? null }));
}

export function uniqueSitemapEntries<T extends { url: string }>(entries: T[]): T[] {
  const seen = new Set<string>();
  return entries.filter(({ url }) => {
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}

export function getBagTotals(lines: { price: number | null; quantity: number }[]): {
  subtotal: number;
  shipping: number;
  total: number;
} | null {
  if (lines.some((line) => line.price === null || !Number.isFinite(line.price))) return null;
  const subtotalPaise = lines.reduce(
    (sum, line) => sum + Math.round((line.price ?? 0) * 100) * line.quantity, 0
  );
  const shippingPaise = subtotalPaise === 0 || subtotalPaise >= 25000 ? 0 : 1800;
  return {
    subtotal: subtotalPaise / 100,
    shipping: shippingPaise / 100,
    total: (subtotalPaise + shippingPaise) / 100,
  };
}

export type CatalogSource = "supabase" | "local-fallback";
export type AvailabilityIssue =
  | "catalogue-unavailable" | "product-unavailable" | "stock-unknown"
  | "out-of-stock" | "quantity-exceeds-stock" | "size-unavailable"
  | "colour-unavailable" | "invalid-quantity" | "options-unknown";

export const availabilityMessages: Record<AvailabilityIssue, string> = {
  "catalogue-unavailable": "Live availability could not be verified.",
  "product-unavailable": "This product is no longer available in the catalogue.",
  "stock-unknown": "Current stock could not be verified.",
  "out-of-stock": "This product is out of stock.",
  "quantity-exceeds-stock": "The total quantity in your bag exceeds current stock.",
  "size-unavailable": "The saved size is no longer offered.",
  "colour-unavailable": "The saved colour is no longer offered.",
  "invalid-quantity": "This quantity is invalid.",
  "options-unknown": "Current size and colour options could not be verified.",
};

/** Evaluate product-level inventory across all selections of the same product. */
export function evaluateCartAvailability<T extends {
  slug: string; quantity: number; size: string; color: string;
}>(cart: T[], products: Product[], source: CatalogSource) {
  const resolved = resolveCartProducts(cart, products);
  const quantities = new Map<string, number>();
  for (const item of cart) {
    if (Number.isSafeInteger(item.quantity) && item.quantity > 0) {
      quantities.set(item.slug, (quantities.get(item.slug) ?? 0) + item.quantity);
    }
  }

  const lines = resolved.map(({ item, product }) => {
    const issues: AvailabilityIssue[] = [];
    const validQuantity = Number.isSafeInteger(item.quantity) && item.quantity > 0;
    if (!validQuantity) issues.push("invalid-quantity");
    if (source !== "supabase") {
      issues.push("catalogue-unavailable");
    } else if (!product) {
      issues.push("product-unavailable");
    } else {
      const stock = product.stockQuantity;
      if (stock === undefined || !Number.isSafeInteger(stock) || stock < 0) {
        issues.push("stock-unknown");
      } else if (stock === 0) {
        issues.push("out-of-stock");
      } else if ((quantities.get(item.slug) ?? 0) > stock) {
        issues.push("quantity-exceeds-stock");
      }
      if (product.catalogOptionsKnown === false) {
        issues.push("options-unknown");
      } else {
        if (!product.sizes.includes(item.size) || (product.outOfStockSizes ?? []).includes(item.size)) {
          issues.push("size-unavailable");
        }
        if (!product.colors.some(color => color.name === item.color)) {
          issues.push("colour-unavailable");
        }
      }
    }
    const canIncrease = issues.length === 0 && product?.stockQuantity !== undefined &&
      (quantities.get(item.slug) ?? 0) < product.stockQuantity;
    return { item, product, issues, canIncrease };
  });
  return { lines, canCheckout: source === "supabase" && lines.length > 0 && lines.every(line => line.issues.length === 0) };
}
