import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import { fetchCatalogProducts } from "@/lib/catalog";
import { WishlistClient } from "@/components/WishlistClient";

export const metadata: Metadata = storefrontMetadata({
  title: "Wishlist",
  description: "Review your saved NOREVA fashion and streetwear pieces.",
  path: "/wishlist",
  noIndex: true,
});

export default async function WishlistPage() {
  const { products } = await fetchCatalogProducts();
  return <WishlistClient products={products} />;
}

