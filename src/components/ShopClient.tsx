"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, CollectionInfo, Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";

type SortOption = "popular" | "newest" | "price-asc" | "price-desc";

export function ShopClient({
  initialProducts,
  categories = CATEGORIES,
  heading = "All Products",
  eyebrow = "Season 04 Catalogue",
  description = "Contemporary streetwear, refined essentials, architectural outerwear, and minimalist leather objects.",
  hideCategoryFilter = false,
  sectionHeading = false,
}: {
  initialProducts: Product[];
  categories?: CollectionInfo[];
  heading?: string;
  eyebrow?: string;
  description?: string;
  hideCategoryFilter?: boolean;
  sectionHeading?: boolean;
}) {
  const Heading = sectionHeading ? "h2" : "h1";
  const [selectedCategory, setSelectedCategory] = useState<string>(
    "all"
  );
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [query, setQuery] = useState("");

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    if (!hideCategoryFilter && selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        list.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
        break;
      case "popular":
      default:
        list.sort((a, b) => b.popularity - a.popularity);
        break;
    }

    return list;
  }, [initialProducts, selectedCategory, sortBy, query, hideCategoryFilter]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-36">
      {/* Page Header */}
      <div className="border-b border-beige pb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
          {eyebrow}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <Heading className="font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
            {heading}
          </Heading>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            {description}
          </p>
        </div>
      </div>

      {/* Filter / Sort / Search Toolbar */}
      <div className="flex flex-col gap-4 border-b border-beige py-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Pills */}
        {!hideCategoryFilter ? (
          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`border px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                selectedCategory === "all"
                  ? "border-charcoal bg-charcoal text-ivory"
                  : "border-beige text-charcoal hover:border-charcoal"
              }`}
            >
              All ({initialProducts.length})
            </button>
            {categories.map((cat) => {
              const count = initialProducts.filter(
                (p) => p.category === cat.slug
              ).length;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  aria-pressed={selectedCategory === cat.slug}
                  className={`border px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                    selectedCategory === cat.slug
                      ? "border-charcoal bg-charcoal text-ivory"
                      : "border-beige text-charcoal hover:border-charcoal"
                  }`}
                >
                  {cat.title} ({count})
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Showing {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "piece" : "pieces"}
          </p>
        )}

        {/* Right Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <label htmlFor="catalogue-search" className="sr-only">
              Filter products by keyword
            </label>
            <input
              id="catalogue-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter items..."
              className="w-full border border-beige bg-ivory-light py-2 pl-9 pr-8 text-xs text-charcoal placeholder:text-muted/70 focus:border-charcoal focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 border border-beige bg-ivory-light px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted" />
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal focus:outline-none"
            >
              <option value="popular">Sort: Popular</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Count */}
      <div className="mt-5 flex items-center justify-between text-xs text-muted">
        <span>
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "result" : "results"}
        </span>
        {(selectedCategory !== "all" || query) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
            }}
            className="uppercase tracking-[0.16em] text-charcoal underline underline-offset-4 hover:opacity-65"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {filteredProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={idx < 4}
            />
          ))}
        </div>
      ) : (
        <div className="my-20 border border-dashed border-beige py-20 text-center">
          <p className="font-display text-2xl font-medium">
            No matching pieces found.
          </p>
          <p className="mt-2 text-sm text-muted">
            Try clearing your search or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
            }}
            className="mt-6 bg-charcoal px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory hover:opacity-85"
          >
            Show All Products
          </button>
        </div>
      )}
    </div>
  );
}

