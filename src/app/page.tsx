import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import { fetchCatalogProducts, fetchCatalogCategories } from "@/lib/catalog";
import { HomeClient } from "@/components/HomeClient";

export const metadata: Metadata = storefrontMetadata({
  title: "NOREVA — Beyond the Ordinary",
  description: "Discover NOREVA contemporary fashion, architectural streetwear and refined essentials.",
  path: "/",
});

export default async function HomePage() {
  const [{ products }, categories] = await Promise.all([fetchCatalogProducts(), fetchCatalogCategories()]);
  return <HomeClient products={products} categories={categories} />;
}
