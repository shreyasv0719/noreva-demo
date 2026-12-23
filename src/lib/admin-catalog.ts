import "server-only";
import { createServerSupabase } from "./supabase/server";
import type { ProductColor } from "./products";
import { isProductImageSource } from "./product-display";

export type AdminCategory = { id: string; name: string; slug: string };

export type AdminCatalogProduct = {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  price: number;
  originalPrice: number | null;
  categoryId: string | null;
  category: string;
  categorySlug: string;
  image: string | null;
  images: string[];
  sizes: string[];
  colors: ProductColor[];
  fabric: string;
  fit: string;
  details: string[];
  popularity: number;
  createdAt: string;
  updatedAt: string;
  stock: number;
  active: boolean;
  featured: boolean;
  isNew: boolean;
  isBestseller: boolean;
};

export type AdminCatalogResult =
  | { status: "ready"; products: AdminCatalogProduct[]; categories: AdminCategory[] | null }
  | { status: "unavailable" };

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string;
  price: number | string;
  original_price: number | string | null;
  category_id: string | null;
  images: unknown;
  available_sizes: unknown;
  available_colours: unknown;
  fabric: string | null;
  fit: string | null;
  details: unknown;
  popularity: number;
  created_at: string;
  updated_at: string;
  stock_quantity: number;
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  categories: { name: string; slug: string } | null;
};

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function colors(value: unknown): ProductColor[] {
  return Array.isArray(value) ? value.filter((v): v is ProductColor =>
    v != null && typeof v.name === "string" && typeof v.hex === "string") : [];
}

/** Read catalogue data for the list and local form previews. */
export async function fetchAdminCatalog(): Promise<AdminCatalogResult> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return { status: "unavailable" };

    const categoryResult = await supabase.from("categories")
      .select("id, name, slug").order("name", { ascending: true });
    const categories = categoryResult.error || !categoryResult.data
      ? null : categoryResult.data as unknown as AdminCategory[];

    const products: AdminCatalogProduct[] = [];
    const batchSize = 500;
    for (let start = 0; ; start += batchSize) {
      const { data, error } = await supabase.from("products")
        .select("id, name, slug, subtitle, description, price, original_price, category_id, images, available_sizes, available_colours, fabric, fit, details, popularity, created_at, updated_at, stock_quantity, is_active, is_featured, is_new, is_bestseller, categories(name, slug)")
        .order("name", { ascending: true }).order("id", { ascending: true })
        .range(start, start + batchSize - 1);
      if (error || !data) return { status: "unavailable" };

      const rows = data as unknown as ProductRow[];
      for (const row of rows) {
        const images = strings(row.images);
        products.push({
          id: row.id, name: row.name, slug: row.slug, subtitle: row.subtitle ?? "",
          description: row.description ?? "", price: Number(row.price),
          originalPrice: row.original_price == null ? null : Number(row.original_price),
          categoryId: row.category_id, category: row.categories?.name ?? "Uncategorized",
          categorySlug: row.categories?.slug ?? "uncategorized", image: images.find(isProductImageSource) ?? null,
          images, sizes: strings(row.available_sizes), colors: colors(row.available_colours),
          fabric: row.fabric ?? "", fit: row.fit ?? "", stock: row.stock_quantity,
          details: strings(row.details), popularity: row.popularity,
          createdAt: row.created_at, updatedAt: row.updated_at,
          active: row.is_active, featured: row.is_featured, isNew: row.is_new,
          isBestseller: row.is_bestseller,
        });
      }
      if (rows.length < batchSize) break;
    }
    return { status: "ready", products, categories };
  } catch {
    return { status: "unavailable" };
  }
}
