import "server-only";
import { createServerSupabase } from "./supabase/server";

export type AdminCatalogProduct = {
  id: string;
  name: string;
  price: number;
  category: string;
  categorySlug: string;
  image: string | null;
  stock: number;
  active: boolean;
};

export type AdminCatalogResult =
  | { status: "ready"; products: AdminCatalogProduct[] }
  | { status: "unavailable" };

type ProductRow = {
  id: string;
  name: string;
  price: number | string;
  images: unknown;
  stock_quantity: number;
  is_active: boolean;
  categories: { name: string; slug: string } | null;
};

/** Read the connected catalogue without substituting preview products. */
export async function fetchAdminCatalog(): Promise<AdminCatalogResult> {
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return { status: "unavailable" };

    const products: AdminCatalogProduct[] = [];
    const batchSize = 500;
    for (let start = 0; ; start += batchSize) {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, images, stock_quantity, is_active, categories(name, slug)")
        .order("name", { ascending: true })
        .order("id", { ascending: true })
        .range(start, start + batchSize - 1);
      if (error || !data) return { status: "unavailable" };

      const rows = data as unknown as ProductRow[];
      for (const row of rows) {
        const image = Array.isArray(row.images)
          ? row.images.find((value): value is string =>
              typeof value === "string" && /^(\/[^/]|https?:\/\/)/.test(value)) ?? null
          : null;
        products.push({
          id: row.id,
          name: row.name,
          price: Number(row.price),
          category: row.categories?.name ?? "Uncategorized",
          categorySlug: row.categories?.slug ?? "uncategorized",
          image,
          stock: row.stock_quantity,
          active: row.is_active,
        });
      }
      if (rows.length < batchSize) break;
    }
    return { status: "ready", products };
  } catch {
    return { status: "unavailable" };
  }
}
