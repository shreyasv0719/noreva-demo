import "server-only";
import {
  CATEGORIES,
  CategorySlug,
  PRODUCTS,
  Product,
  ProductColor,
} from "./products";
import { createServerSupabase } from "./supabase/server";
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
  is_active: boolean;
  popularity: number;
  created_at: string;
  categories?: { slug: string; name: string } | null;
}

function mapDbProduct(row: DbProductRow): Product & { stockQuantity: number } {
  const catSlug = (row.categories?.slug || "streetwear") as CategorySlug;
  const collections = [catSlug];
  if (row.is_featured) collections.push("new-arrivals", "bestsellers");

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
    images:
      Array.isArray(row.images) && row.images.length > 0
        ? row.images
        : ["/images/prod-wool-overcoat.jpg"],
    isNew: row.is_featured,
    isBestseller: row.popularity >= 88,
    isSale:
      row.original_price != null && Number(row.original_price) > Number(row.price),
    popularity: row.popularity ?? 0,
    releaseDate: row.created_at?.slice(0, 10) || "2026-11-01",
    stockQuantity: row.stock_quantity,
  };
}

/**
 * Fetches active products from Supabase PostgreSQL when configured.
 * Falls back cleanly to static local catalog only when Supabase env vars are absent.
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

    if (error || !data || data.length === 0) {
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
          .single();
        if (!error && data) {
          return mapDbProduct(data as unknown as DbProductRow);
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

