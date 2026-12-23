"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProductImage } from "./ProductImage";
import { Heart, Plus } from "lucide-react";
import { Product, formatPrice } from "@/lib/products";
import { useStore } from "@/context/StoreContext";
import { productStockState } from "@/lib/product-stock";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { cart, addToCart, toggleWishlist, isWishlisted, isHydrated } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const saved = isHydrated && isWishlisted(product.slug, product.id);
  const secondaryImage = product.images[1] ?? product.images[0];
  const inBag = cart.filter((item) => item.slug === product.slug).reduce((sum, item) => sum + item.quantity, 0);
  const stock = productStockState(product.stockQuantity);
  const remaining = productStockState(product.stockQuantity, inBag).remaining;
  const quickAddUnavailable = remaining === 0 || (product.stockQuantity !== undefined && stock.status === "unknown") ||
    !product.sizes.some((size) => !(product.outOfStockSizes ?? []).includes(size));

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const firstAvailableSize =
      product.sizes.find((s) => !(product.outOfStockSizes ?? []).includes(s)) ??
      product.sizes[0];
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      size: firstAvailableSize,
      color: activeColor.name,
      colorHex: activeColor.hex,
      quantity: 1,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.slug, product.name, product.id);
  };

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            priority={priority}
            sizes="(max-width: 1024px) 50vw, 25vw"
            className={`object-cover object-top transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hovered && secondaryImage !== product.images[0]
                ? "scale-105 opacity-0"
                : "scale-100 opacity-100 group-hover:scale-105"
            }`}
          />
          {secondaryImage !== product.images[0] && (
            <ProductImage
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              sizes="(max-width: 1024px) 50vw, 25vw"
              className={`object-cover object-top transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hovered ? "scale-105 opacity-100" : "scale-100 opacity-0"
              }`}
            />
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isSale && (
            <span className="bg-terracotta px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-ivory">
              Sale
            </span>
          )}
          {product.isNew && !product.isSale && (
            <span className="bg-charcoal px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-ivory">
              New
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={saved}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-ivory/85 text-charcoal backdrop-blur-sm transition-all hover:bg-ivory"
        >
          <Heart
            className="h-3.5 w-3.5 transition-colors"
            strokeWidth={1.8}
            fill={saved ? "#141413" : "none"}
          />
        </button>

        {/* Quick Add */}
        <button
          type="button"
          disabled={quickAddUnavailable}
          onClick={handleQuickAdd}
          aria-label={`Quick add ${product.name} to bag`}
          className="product-quick-add absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 bg-charcoal/95 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ivory opacity-0 backdrop-blur-sm transition-all duration-300 hover:bg-charcoal focus:translate-y-0 focus:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Plus className="h-3.5 w-3.5" />
          {quickAddUnavailable ? "Unavailable" : "Quick Add"}
        </button>
      </div>

      {/* Meta */}
      <div className="mt-3.5 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="text-sm font-medium leading-snug text-charcoal transition-opacity hover:opacity-70"
          >
            {product.name}
          </Link>
          <div className="flex shrink-0 items-baseline gap-1.5 text-sm">
            {product.originalPrice && (
              <span className="text-xs text-muted line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            <span
              className={`font-medium ${
                product.isSale ? "text-terracotta" : "text-charcoal"
              }`}
            >
              {formatPrice(product.price)}
            </span>
          </div>
        </div>

        <p className="text-xs text-muted">{product.subtitle}</p>
        {stock.status === "out" && <p className="text-xs font-semibold text-terracotta">Out of stock</p>}
        {stock.status === "low" && <p className="text-xs font-semibold text-muted">Low stock · {stock.remaining} left</p>}

        {/* Color Swatches */}
        {product.colors.length > 0 && (
          <div className="mt-1 flex items-center gap-1.5">
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                aria-label={`Select colour ${color.name}`}
                aria-pressed={idx === selectedColorIdx}
                title={color.name}
                className={`h-3.5 w-3.5 rounded-full border p-[1px] transition-all ${
                  idx === selectedColorIdx
                    ? "border-charcoal scale-110"
                    : "border-charcoal/25 hover:border-charcoal/60"
                }`}
              >
                <span
                  className="block h-full w-full rounded-full"
                  style={{ backgroundColor: color.hex }}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

