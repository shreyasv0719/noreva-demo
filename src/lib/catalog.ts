import "server-only";
import {
  CATEGORIES,
  PRODUCTS,
  Product,
  ProductColor,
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
    images: Array.isArray(row.images) ? row.images.filter(isProductImageSource) : [],
    isFeatured: row.is_featured,
    isNew: row.is_new === true,
    isBestseller: row.is_bestseller === true,
    isSale:
      row.original_price != null && Number(row.original_price) > Number(row.price),
    popularity: row.popularity ?? 0,
    releaseDate: row.created_at?.slice(0, 10) || "2026-11-01",
    stockQuantity: row.stock_quantity,
    catalogOptionsKnown: Array.isArray(row.available_sizes) && row.available_sizes.length > 0 &&
      row.available_sizes.every(size => typeof size === "string" && Boolean(size.trim())) &&
      Array.isArray(row.available_colours) && row.available_colours.length > 0 &&
      row.available_colours.every(color => color && typeof color.name === "string" && Boolean(color.name.trim())),
  };
}

/**
 * Fetches active products from Supabase PostgreSQL when configured.
 * Falls back to the local catalog when Supabase is unavailable.
 */
export async function fetchCatalogProducts(): Promise<{
  products: Product[];
  source: "supabase" | "local-fallback";
}> {
  if (!isSupabaseConfigured()) {
    return { products: PRODUCTS, source: "local-fallback" };
  }

  try {
    const supabase = await createServerSupabase();
    if (!supabase) return { products: PRODUCTS, source: "local-fallback" };

    const { data, error } = await supabase
      .from("products")
      .select("*, categories(slug, name)")
      .eq("is_active", true)
      .order("popularity", { ascending: false });

    if (process.env.NODE_ENV === "development") {
      console.log("[NOREVA CATALOG]", {
        source: error ? "query-error" : "supabase",
        productCount: data?.length ?? 0,
        error: error?.message ?? null,
      });
    }

    if (error || !data) {
      return { products: PRODUCTS, source: "local-fallback" };
    }

    return {
      products: (data as unknown as DbProductRow[]).map(mapDbProduct),
      source: "supabase",
    };
  } catch {
    return { products: PRODUCTS, source: "local-fallback" };
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      if (supabase) {
        const { data, error } = await supabase
          .from("products")
          .select("*, categories(slug, name)")
          .eq("slug", slug)
          .eq("is_active", true)
          .maybeSingle();
        if (!error) {
          return data ? mapDbProduct(data as unknown as DbProductRow) : null;
        }
      }
    } catch {
      // fall through
    }
  }
  return PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export async function fetchCatalogCategories() {
  if (!isSupabaseConfigured()) return CATEGORIES;
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return CATEGORIES;
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, description, image_url")
      .order("created_at", { ascending: true });
    if (error || !data || data.length === 0) return CATEGORIES;
    return data.map((c, idx) => ({
      slug: c.slug,
      title: c.name,
      eyebrow: `0${idx + 1} / Collection`,
      description: c.description || "",
      image: c.image_url || "/images/cat-outerwear.jpg",
    }));
  } catch {
    return CATEGORIES;
  }
}

