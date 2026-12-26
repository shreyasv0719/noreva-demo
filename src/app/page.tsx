import type { Metadata } from "next";
import {
  fetchCatalogProducts,
  fetchCatalogCategories,
  fetchCatalogLookbook,
} from "@/lib/catalog";
import { fetchSanityHomepage } from "@/lib/sanity-homepage";
import { HomeClient } from "@/components/HomeClient";
import { storefrontMetadata } from "@/lib/storefront-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const homepage = await fetchSanityHomepage();

  return storefrontMetadata({
    title: homepage?.seoTitle || "NOREVA — Beyond the Ordinary",
    description:
      homepage?.seoDescription ||
      "Discover NOREVA contemporary fashion, architectural streetwear and refined essentials.",
    path: "/",
    image: homepage?.heroImage || "/images/hero-campaign.jpg",
  });
}

export default async function HomePage() {
  const [{ products }, categories, homepage, lookbook] = await Promise.all([
    fetchCatalogProducts(),
    fetchCatalogCategories(),
    fetchSanityHomepage(),
    fetchCatalogLookbook(),
  ]);

  return (
    <HomeClient
      products={products}
      categories={categories}
      homepage={homepage}
      lookbook={lookbook}
    />
  );
}
