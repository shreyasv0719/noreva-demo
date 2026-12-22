import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import { fetchCatalogProducts } from "@/lib/catalog";
import { CartClient } from "@/components/CartClient";

export const metadata: Metadata = storefrontMetadata({
  title: "Shopping Bag",
  description: "Review your selected NOREVA pieces and estimated total.",
  path: "/cart",
  noIndex: true,
});

export default async function CartPage() {
  const { products, source } = await fetchCatalogProducts();
  return <CartClient products={products} source={source} />;
}

