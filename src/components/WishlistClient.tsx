"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { matchesWishlistEntry } from "@/lib/storefront-state";
import type { Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";

export function WishlistClient({ products }: { products: Product[] }) {
  const { wishlist, isHydrated } = useStore();

  const savedProducts = products.filter((p) => wishlist.some((entry) => matchesWishlistEntry(entry, p)));

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-36 sm:px-8 lg:px-12">
        <div className="h-12 w-64 animate-pulse bg-stone" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <div className="border-b border-beige pb-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
          Saved Archive
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
          Wishlist ({savedProducts.length})
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="my-16 flex flex-col items-center justify-center border border-dashed border-beige py-24 text-center">
          <Heart className="h-10 w-10 text-muted/60" strokeWidth={1.3} />
          <h2 className="mt-5 font-display text-2xl font-bold uppercase">
            No saved pieces yet.
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Tap the heart icon on any piece to keep it saved right here in your
            browser.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 bg-charcoal px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:opacity-85"
          >
            Explore Collection <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

