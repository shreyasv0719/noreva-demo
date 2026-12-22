import type { Metadata } from "next";
import { fetchCatalogProducts } from "@/lib/catalog";
import { CheckoutPreview } from "@/components/CheckoutPreview";

export const metadata: Metadata = {
  title: "Checkout Preview",
  description: "Preview the NOREVA checkout layout and your bag summary.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const { products, source } = await fetchCatalogProducts();
  return <CheckoutPreview products={products} source={source} />;
}
