import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import { Suspense } from "react";
import { fetchCatalogProducts, fetchCatalogCategories } from "@/lib/catalog";
import { SearchClient } from "@/components/SearchClient";

export const metadata: Metadata = storefrontMetadata({
  title: "Search",
  description: "Search the NOREVA catalogue by product name, silhouette or category.",
  path: "/search",
  noIndex: true,
});

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const [{ products }, categories] = await Promise.all([
    fetchCatalogProducts(), fetchCatalogCategories(),
  ]);
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-36 sm:px-8 lg:px-12">
          <div role="status" className="h-12 w-48 animate-pulse bg-stone motion-reduce:animate-none">
            <span className="sr-only">Loading search</span>
          </div>
        </div>
      }
    >
      <SearchClient key={q} products={products} categories={categories} />
    </Suspense>
  );
}

