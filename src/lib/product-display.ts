import type { Product } from "./products";
import type { CatalogSource } from "./storefront-state";

/** Accept catalogue image paths and HTTP(S) URLs, leaving missing images empty. */
export function isProductImageSource(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;
  if (/^\/[^/\\]/.test(value)) return true;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

type SavedDisplay = { name: string; image: string; size: string; color: string; colorHex: string };

/** Resolve presentation only. Pricing and availability remain in storefront-state. */
export function resolveCartDisplay(item: SavedDisplay, product: Product | null, source: CatalogSource) {
  const color = product?.colors.find(option => option.name === item.color);
  return {
    name: product?.name ?? item.name,
    image: product
      ? product.images.find(isProductImageSource) ?? null
      : isProductImageSource(item.image) ? item.image : null,
    price: product?.price ?? null,
    size: product?.sizes.find(size => size === item.size) ?? item.size,
    color: color?.name ?? item.color,
    colorHex: color?.hex ?? (product ? null : item.colorHex),
    catalogueState: source !== "supabase" ? "unverified" as const
      : product ? "current" as const : "unavailable" as const,
  };
}
