import type { MetadataRoute } from "next";
import { CATEGORIES, PRODUCTS, SPECIAL_COLLECTIONS } from "@/lib/products";
import { SITE_CONFIG } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url;
  const now = new Date();

  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/lookbook",
    "/contact",
    "/cart",
    "/wishlist",
    "/search",
    "/privacy",
    "/shipping-returns",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/shop" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "" ? 1.0 : route === "/shop" ? 0.9 : 0.7,
  }));

  const collectionRoutes = [
    ...CATEGORIES.map((c) => c.slug),
    ...Object.keys(SPECIAL_COLLECTIONS),
  ].map((slug) => ({
    url: `${baseUrl}/collections/${slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const productRoutes = PRODUCTS.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(p.releaseDate),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}

