import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import { fetchCatalogProducts, fetchCatalogCategories } from "@/lib/catalog";
import { ShopClient } from "@/components/ShopClient";

export const revalidate = 60;

export const metadata: Metadata = storefrontMetadata({
  title: "Shop All",
  description: "Explore the NOREVA catalogue of contemporary streetwear, heavyweight essentials, outerwear and accessories.",
  path: "/shop",
});

export default async function ShopPage() {
  const [{ products }, categories] = await Promise.all([
    fetchCatalogProducts(), fetchCatalogCategories(),
  ]);
  return <ShopClient initialProducts={products} categories={categories} />;
}

