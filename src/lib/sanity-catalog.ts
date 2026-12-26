import "server-only";
import { isSanityConfigured, sanityClient } from "./sanity";

export interface SanityProduct {
  supabaseProductId?: string;
  slug?: string;
  name?: string;
  subtitle?: string;
  description?: string;
  details?: string[];
  fabric?: string;
  fit?: string;
  sizes?: string[];
  outOfStockSizes?: string[];
  colors?: { name: string; hex: string }[];
  images?: { url: string; alt?: string }[];
  categorySlug?: string;
  collections?: string[];
  isActive?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  isBestseller?: boolean;
  isSale?: boolean;
  popularity?: number;
  releaseDate?: string;
  seoTitle?: string;
  seoDescription?: string;
}

const SANITY_PRODUCTS_QUERY = `
  *[
    _type == "product" &&
    (defined(supabaseProductId) || defined(slug.current))
  ] {
    supabaseProductId,
    "slug": slug.current,
    name,
    subtitle,
    description,
    details,
    fabric,
    fit,
    sizes,
    outOfStockSizes,
    colors[] {
      name,
      hex
    },
    images[] {
      "url": asset->url,
      alt
    },
    "categorySlug": category->slug.current,
    collections,
    isActive,
    isFeatured,
    isNew,
    isBestseller,
    isSale,
    popularity,
    releaseDate,
    seoTitle,
    seoDescription
  }
`;

export async function fetchSanityProducts(): Promise<SanityProduct[]> {
  if (!isSanityConfigured()) return [];
  try {
    return await sanityClient.fetch<SanityProduct[]>(
      SANITY_PRODUCTS_QUERY,
      {},
      { next: { revalidate: 60, tags: ["sanity-products", "sanity"] } }
    );
  } catch (error) {
    console.error("[NOREVA SANITY PRODUCTS]", error);
    return [];
  }
}
