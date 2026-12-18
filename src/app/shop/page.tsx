import type { Metadata } from "next";
import { PRODUCTS } from "@/lib/products";
import { ShopClient } from "@/components/ShopClient";

export const metadata: Metadata = {
  title: "Shop All",
  description:
    "Explore the complete NOREVA catalogue — contemporary streetwear, heavyweight essentials, outerwear, and minimalist leather accessories.",
  alternates: {
    canonical: "/shop",
  },
};

export default function ShopPage() {
  return <ShopClient initialProducts={PRODUCTS} />;
}

