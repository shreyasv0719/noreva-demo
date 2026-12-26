import "server-only";
import { fetchSanityProducts, type SanityProduct } from "./sanity-catalog";
import { fetchSanityCategories } from "./sanity-categories";
import { fetchSanityLookbook } from "./sanity-lookbook";
import {
  CATEGORIES,
  LOOKBOOK_ENTRIES,
  PRODUCTS,
  type CollectionInfo,
  type LookbookEntry,
  type Product,
  type ProductColor,
} from "./products";
import { createServerSupabase } from "./supabase/server";
import { isProductImageSource } from "./product-display";
import { isSupabaseConfigured } from "./supabase/env";

interface DbProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string;
  price: number;
  original_price: number | null;
  images: string[] | null;
  available_sizes: string[] | null;
  available_colours: ProductColor[] | null;
  fabric: string | null;
  fit: string | null;
  details: string[] | null;
  stock_quantity: number;
  is_featured: boolean;
  is_new?: boolean;
  is_bestseller?: boolean;
  is_active: boolean;
  popularity: number;
  created_at: string;
  categories?: { slug: string; name: string } | null;
}

function mapDbProduct(row: DbProductRow): Product & { stockQuantity: number } {
  const catSlug = row.categories?.slug || "uncategorized";
  const collections: string[] = [catSlug];

  if (row.is_new) collections.push("new-arrivals");
  if (row.is_bestseller) collections.push("bestsellers");

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle || "",
    price: Number(row.price),
    originalPrice:
      row.original_price != null ? Number(row.original_price) : undefined,
    category: catSlug,
    collections,
    description: row.description,
    details: Array.isArray(row.details) ? row.details : [],
    fabric: row.fabric || "",
    fit: row.fit || "",
    sizes:
      Array.isArray(row.available_sizes) && row.available_sizes.length > 0
        ? row.available_sizes
        : ["One Size"],
    colors:
      Array.isArray(row.available_colours) && row.available_colours.length > 0
        ? row.available_colours
        : [{ name: "Default", hex: "#141413" }],
    images: Array.isArray(row.images)
      ? row.images.filter(isProductImageSource)
      : [],
    isFeatured: row.is_featured,
    isNew: row.is_new === true,
    isBestseller: row.is_bestseller === true,
    isSale:
      row.original_price != null &&
      Number(row.original_price) > Number(row.price),
    popularity: row.popularity ?? 0,
    releaseDate: row.created_at?.slice(0, 10) || "2026-11-01",
    stockQuantity: row.stock_quantity,
    catalogOptionsKnown:
      Array.isArray(row.available_sizes) &&
      row.available_sizes.length > 0 &&
      row.available_sizes.every(
        (size) => typeof size === "string" && Boolean(size.trim())
      ) &&
      Array.isArray(row.available_colours) &&
      row.available_colours.length > 0 &&
      row.available_colours.every(
        (color) =>
          color &&
          typeof color.name === "string" &&
          Boolean(color.name.trim())
      ),
  };
}

function mergeSanityProductContent(
  base: Product,
  content: SanityProduct
): Product | null {
  // Respect explicit unpublish/hide flag from Sanity
  if (content.isActive === false) return null;

  const sanityImageUrls = Array.isArray(content.images)
    ? content.images
        .map((img) => img?.url)
        .filter(isProductImageSource)
    : [];

  const category = content.categorySlug?.trim() || base.category;
  const isNew =
    typeof content.isNew === "boolean" ? content.isNew : base.isNew;
  const isBestseller =
    typeof content.isBestseller === "boolean"
      ? content.isBestseller
      : base.isBestseller;
  const isFeatured =
    typeof content.isFeatured === "boolean"
      ? content.isFeatured
      : base.isFeatured;
  const isSale =
    typeof content.isSale === "boolean" ? content.isSale : base.isSale;

  const mergedCollections = new Set<string>(
    Array.isArray(content.collections) && content.collections.length > 0
      ? content.collections.filter((c) => typeof c === "string" && c.trim())
      : base.collections
  );
  if (category && category !== "uncategorized") mergedCollections.add(category);
  if (isNew) mergedCollections.add("new-arrivals");
  if (isBestseller) mergedCollections.add("bestsellers");

  const validColors = Array.isArray(content.colors)
    ? content.colors.filter(
        (c) =>
          c &&
          typeof c.name === "string" &&
          c.name.trim().length > 0 &&
          typeof c.hex === "string" &&
          c.hex.trim().length > 0
      )
    : [];

  const validSizes = Array.isArray(content.sizes)
    ? content.sizes.filter((s) => typeof s === "string" && s.trim().length > 0)
    : [];

  const validOutOfStockSizes = Array.isArray(content.outOfStockSizes)
    ? content.outOfStockSizes.filter(
        (s) => typeof s === "string" && s.trim().length > 0
      )
    : base.outOfStockSizes;

  return {
    ...base,
    name: content.name?.trim() || base.name,
    subtitle: content.subtitle?.trim() || base.subtitle,
    description: content.description?.trim() || base.description,
    details:
      Array.isArray(content.details) && content.details.length > 0
        ? content.details.filter((d) => typeof d === "string" && d.trim())
        : base.details,
    fabric: content.fabric?.trim() || base.fabric,
    fit: content.fit?.trim() || base.fit,
    sizes: validSizes.length > 0 ? validSizes : base.sizes,
    outOfStockSizes: validOutOfStockSizes,
    colors: validColors.length > 0 ? validColors : base.colors,
    images: sanityImageUrls.length > 0 ? sanityImageUrls : base.images,
    category,
    collections: [...mergedCollections],
    isFeatured,
    isNew,
    isBestseller,
    isSale,
    popularity:
      typeof content.popularity === "number"
        ? content.popularity
        : base.popularity,
    releaseDate: content.releaseDate || base.releaseDate,
    seoTitle: content.seoTitle?.trim() || base.seoTitle,
    seoDescription: content.seoDescription?.trim() || base.seoDescription,
  };
}

function applySanityOverlay(
  baseProducts: Product[],
  sanityProducts: SanityProduct[]
): Product[] {
  if (sanityProducts.length === 0) return baseProducts;

  const bySupabaseId = new Map<string, SanityProduct>();
  const bySlug = new Map<string, SanityProduct>();

  for (const sp of sanityProducts) {
    if (sp.supabaseProductId) bySupabaseId.set(sp.supabaseProductId, sp);
    if (sp.slug) bySlug.set(sp.slug, sp);
  }

  return baseProducts
    .map((product) => {
      const content =
        bySupabaseId.get(product.id) ?? bySlug.get(product.slug) ?? null;
      if (!content) return product;
      return mergeSanityProductContent(product, content);
    })
    .filter((p): p is Product => p !== null)
    .sort((a, b) => b.popularity - a.popularity);
}

/**
 * Fetches active products from Supabase and overlays editorial
 * merchandising content from Sanity (by supabaseProductId or slug).
 * Supabase remains the authoritative source of truth for price and stock.
 */
export async function fetchCatalogProducts(): Promise<{
  products: Product[];
  source: "supabase" | "local-fallback";
}> {
  const sanityProductsPromise = fetchSanityProducts();

  if (!isSupabaseConfigured()) {
    const sanityProducts = await sanityProductsPromise;
    return {
      products: applySanityOverlay(PRODUCTS, sanityProducts),
      source: "local-fallback",
    };
  }

  try {
    const supabase = await createServerSupabase();
    if (!supabase) {
      const sanityProducts = await sanityProductsPromise;
      return {
        products: applySanityOverlay(PRODUCTS, sanityProducts),
        source: "local-fallback",
      };
    }

    const [{ data, error }, sanityProducts] = await Promise.all([
      supabase
        .from("products")
        .select("*, categories(slug, name)")
        .eq("is_active", true)
        .order("popularity", { ascending: false }),
      sanityProductsPromise,
    ]);

    if (error || !data) {
      console.error("[NOREVA CATALOG]", error?.message);
      return {
        products: applySanityOverlay(PRODUCTS, sanityProducts),
        source: "local-fallback",
      };
    }

    const supabaseProducts = (data as unknown as DbProductRow[]).map(
      mapDbProduct
    );
    const mergedProducts = applySanityOverlay(supabaseProducts, sanityProducts);

    return {
      products: mergedProducts,
      source: "supabase",
    };
  } catch (error) {
    console.error("[NOREVA CATALOG]", error);
    const sanityProducts = await sanityProductsPromise;
    return {
      products: applySanityOverlay(PRODUCTS, sanityProducts),
      source: "local-fallback",
    };
  }
}

export async function fetchProductBySlug(
  slug: string
): Promise<Product | null> {
  const { products } = await fetchCatalogProducts();
  return products.find((product) => product.slug === slug) ?? null;
}

/**
 * Fetches categories from Supabase (or local defaults) and overlays
 * Sanity CMS fields (title, eyebrow, description, image, accent,
 * displayOrder, isActive, SEO).
 */
export async function fetchCatalogCategories(): Promise<CollectionInfo[]> {
  const sanityCatsPromise = fetchSanityCategories();
  let baseCategories: CollectionInfo[] = CATEGORIES;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      if (supabase) {
        const { data, error } = await supabase
          .from("categories")
          .select("id, name, slug, description, image_url")
          .order("created_at", { ascending: true });

        if (!error && data && data.length > 0) {
          baseCategories = data.map((c, idx) => ({
            slug: c.slug,
            title: c.name,
            eyebrow: `0${idx + 1} / Collection`,
            description: c.description || "",
            image: isProductImageSource(c.image_url)
              ? c.image_url
              : "/images/cat-outerwear.jpg",
          }));
        }
      }
    } catch {
      // Keep default baseCategories
    }
  }

  const sanityCats = await sanityCatsPromise;
  if (sanityCats.length === 0) return baseCategories;

  const baseBySlug = new Map(baseCategories.map((c) => [c.slug, c]));
  const result: CollectionInfo[] = [];
  const seen = new Set<string>();

  // First process Sanity categories in displayOrder
  for (const sc of sanityCats) {
    if (!sc.slug) continue;
    seen.add(sc.slug);

    // Hide deactivated categories from storefront
    if (sc.isActive === false) continue;

    const base = baseBySlug.get(sc.slug);
    const sanityImg = isProductImageSource(sc.image) ? sc.image : undefined;

    result.push({
      slug: sc.slug,
      title: sc.title?.trim() || base?.title || sc.slug,
      eyebrow:
        sc.eyebrow?.trim() ||
        base?.eyebrow ||
        `${String(result.length + 1).padStart(2, "0")} / Collection`,
      description: sc.description?.trim() || base?.description || "",
      image: sanityImg || base?.image || "/images/cat-outerwear.jpg",
      imageAlt: sc.imageAlt?.trim() || undefined,
      accent: sc.accent?.trim() || base?.accent,
      displayOrder:
        typeof sc.displayOrder === "number" ? sc.displayOrder : undefined,
      seoTitle: sc.seoTitle?.trim() || undefined,
      seoDescription: sc.seoDescription?.trim() || undefined,
    });
  }

  // Append any remaining base categories not yet created in Sanity
  for (const base of baseCategories) {
    if (!seen.has(base.slug)) {
      result.push(base);
    }
  }

  return result;
}

/**
 * Fetches editorial Lookbook entries from Sanity when present,
 * falling back cleanly to the curated local lookbook entries.
 */
export async function fetchCatalogLookbook(): Promise<LookbookEntry[]> {
  const sanityEntries = await fetchSanityLookbook();
  if (sanityEntries.length > 0) return sanityEntries;
  return LOOKBOOK_ENTRIES;
}
