"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import type { CollectionInfo, Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";

export function SearchClient({ products, categories }: {
  products: Product[];
  categories: CollectionInfo[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") ?? "";
  const [input, setInput] = useState(initialQuery);

  const activeQuery = (searchParams.get("q") ?? "").trim();

  const results = useMemo(() => {
    const q = activeQuery.toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [activeQuery, products]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      router.push("/search");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <div className="border-b border-beige pb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
          Catalogue Search
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
          Search
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 flex max-w-2xl gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <label htmlFor="page-search-input" className="sr-only">
              Search NOREVA products
            </label>
            <input
              id="page-search-input"
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search by product name or category (e.g. hoodie, overcoat, leather)..."
              className="w-full border border-charcoal/25 bg-ivory-light py-3.5 pl-11 pr-10 text-sm focus:border-charcoal focus:outline-none"
            />
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput("");
                  router.push("/search");
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="bg-charcoal px-4 py-3.5 sm:px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:opacity-85"
          >
            Search
          </button>
        </form>

        {/* Quick suggestions */}
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted">
            Suggestions:
          </span>
          {["Overcoat", "Hoodie", "Leather", "Denim", ...categories.map((c) => c.title)].map(
            (term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setInput(term);
                  router.push(`/search?q=${encodeURIComponent(term)}`);
                }}
                className="border border-beige px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-charcoal/80 hover:border-charcoal hover:text-charcoal"
              >
                {term}
              </button>
            )
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mt-10">
        {!activeQuery ? (
          <div className="py-16 text-center text-sm text-muted">
            Enter a product name or category above to search the Season 04
            catalogue.
          </div>
        ) : results.length > 0 ? (
          <>
            <p role="status" className="mb-8 text-xs uppercase tracking-[0.18em] text-muted">
              Showing {results.length}{" "}
              {results.length === 1 ? "result" : "results"} for &ldquo;
              {activeQuery}&rdquo;
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <div role="status" className="my-12 border border-dashed border-beige px-4 py-20 text-center">
            <h2 className="font-display text-2xl font-bold uppercase">
              No results for &ldquo;{activeQuery}&rdquo;
            </h2>
            <p className="mt-2 text-sm text-muted">
              Try searching for broader terms like &ldquo;coat&rdquo;,
              &ldquo;tee&rdquo;, &ldquo;streetwear&rdquo;, or
              &ldquo;accessories&rdquo;.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

