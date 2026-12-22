import type { MetadataRoute } from "next";
import { SPECIAL_COLLECTIONS } from "@/lib/products";
import { fetchCatalogProducts, fetchCatalogCategories } from "@/lib/catalog";
import { uniqueSitemapEntries } from "@/lib/storefront-state";
import { SITE_CONFIG } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ products }, categories] = await Promise.all([
    fetchCatalogProducts(), fetchCatalogCategories(),
  ]);
  const baseUrl = SITE_CONFIG.url;

  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/lookbook",
    "/contact",
    "/privacy",
    "/shipping-returns",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" || route === "/shop" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "" ? 1.0 : route === "/shop" ? 0.9 : 0.7,
  }));

  const collectionRoutes = [
    ...categories.map((c) => c.slug),
    ...Object.keys(SPECIAL_COLLECTIONS),
  ].map((slug) => ({
    url: `${baseUrl}/collections/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const productRoutes = products.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return uniqueSitemapEntries([...staticRoutes, ...collectionRoutes, ...productRoutes]);
}

