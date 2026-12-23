"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProductImage } from "./ProductImage";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { Product, formatPrice } from "@/lib/products";
import { buildProductWhatsAppUrl } from "@/lib/config";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { productStockState } from "@/lib/product-stock";

export function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { cart, addToCart, toggleWishlist, isWishlisted, isHydrated } = useStore();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const saved = isHydrated && isWishlisted(product.slug, product.id);
  const inBag = cart.filter((item) => item.slug === product.slug).reduce((sum, item) => sum + item.quantity, 0);
  const stock = productStockState(product.stockQuantity);
  const remaining = productStockState(product.stockQuantity, inBag).remaining ?? undefined;
  const invalidStock = product.stockQuantity !== undefined && stock.status === "unknown";

  const handleAddToCart = () => {
    if (invalidStock) {
      setSizeError("Stock could not be verified.");
      return;
    }
    if (remaining !== undefined && (remaining === 0 || quantity > remaining)) {
      setSizeError("The requested quantity is unavailable.");
      return;
    }
    if (!selectedSize) {
      setSizeError("Please select a size before adding to your bag.");
      return;
    }
    setSizeError("");
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      size: selectedSize,
      color: activeColor.name,
      colorHex: activeColor.hex,
      quantity,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 sm:px-8 lg:px-12 lg:pt-32">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-muted"
      >
        <Link href="/" className="hover:text-charcoal">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/shop" className="hover:text-charcoal">
          Shop
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          href={`/collections/${product.category}`}
          className="hover:text-charcoal"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-charcoal">{product.name}</span>
      </nav>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Gallery */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
          {product.images.length > 1 && (
            <div className="flex gap-3 sm:w-20 sm:flex-col">
              {product.images.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  aria-label={`View image ${idx + 1}`}
                  aria-pressed={idx === activeImage}
                  className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden border bg-stone transition-all sm:w-full ${
                    idx === activeImage
                      ? "border-charcoal"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <ProductImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    sizes="80px"
                    className="object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative aspect-[3/4] w-full flex-1 overflow-hidden bg-stone">
            <ProductImage
              src={product.images[activeImage] ?? product.images[0]}
              alt={product.name}
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover object-top"
            />
            {product.isSale && (
              <span className="absolute left-4 top-4 bg-terracotta px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory">
                Sale
              </span>
            )}
          </div>
        </div>

        {/* Right: Product Info & Controls */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              {product.category} / {product.id.toUpperCase()}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-1.5 text-sm text-muted">{product.subtitle}</p>

            {/* Price */}
            <div className="mt-5 flex items-baseline gap-3 border-b border-beige pb-6">
              <span
                className={`font-display text-2xl font-semibold ${
                  product.isSale ? "text-terracotta" : "text-charcoal"
                }`}
              >
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-base text-muted line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="ml-auto text-[10px] uppercase tracking-[0.16em] text-muted">
                INR
              </span>
            </div>

            {/* Description */}
            <p className="mt-6 text-sm leading-relaxed text-charcoal/85">
              {product.description}
            </p>

            {/* Colour Selector */}
            <div className="mt-7">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                <span className="font-semibold">Colour</span>
                <span className="text-muted">{activeColor.name}</span>
              </div>
              <div className="mt-3 flex items-center gap-2.5">
                {product.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    aria-label={`Select colour ${color.name}`}
                    aria-pressed={idx === selectedColorIdx}
                    className={`h-8 w-8 rounded-full border p-[2px] transition-all ${
                      idx === selectedColorIdx
                        ? "border-charcoal scale-105"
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
            </div>

            {/* Size Selector */}
            <div className="mt-7">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                <span className="font-semibold">Size</span>
                <span className="text-muted">
                  {selectedSize ? `Selected: ${selectedSize}` : "Select a size"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const unavailable = (product.outOfStockSizes ?? []).includes(
                    size
                  );
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={unavailable}
                      onClick={() => {
                        setSelectedSize(size);
                        setSizeError("");
                      }}
                      aria-pressed={active}
                      className={`min-w-[52px] border px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                        unavailable
                          ? "cursor-not-allowed border-beige/60 text-muted/40 line-through"
                          : active
                          ? "border-charcoal bg-charcoal text-ivory"
                          : "border-beige text-charcoal hover:border-charcoal"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {sizeError && (
                <p
                  role="alert"
                  className="mt-2.5 text-xs font-medium text-terracotta"
                >
                  {sizeError}
                </p>
              )}
            </div>

            {remaining !== undefined && (
              <p className="mt-4 text-xs text-muted">
                {stock.status === "out" ? "Out of stock." : remaining === 0 ? "No additional stock available." :
                  `${remaining} available${stock.status === "low" ? " · Low stock" : ""}`}
              </p>
            )}
            {invalidStock && <p role="status" className="mt-4 text-xs text-muted">Stock could not be verified.</p>}
            {/* Quantity + Actions */}
            <div className="mt-8 flex flex-col gap-3">
              <div className="flex gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-beige bg-ivory-light">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-3.5 text-charcoal/70 hover:text-charcoal"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={remaining !== undefined && quantity >= remaining}
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="px-3.5 py-3.5 text-charcoal/70 hover:text-charcoal"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Add to Bag */}
                <button
                  type="button"
                  disabled={invalidStock || remaining === 0 || (remaining !== undefined && quantity > remaining)}
                  onClick={handleAddToCart}
                  className="flex flex-1 items-center justify-center gap-2 bg-charcoal px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-90"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" /> {invalidStock || remaining === 0 ? "Unavailable" : "Add to Bag"}
                    </>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.slug, product.name, product.id)}
                  aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                  aria-pressed={saved}
                  className="flex w-12 shrink-0 items-center justify-center border border-beige transition-colors hover:border-charcoal"
                >
                  <Heart
                    className="h-4 w-4"
                    fill={saved ? "#141413" : "none"}
                  />
                </button>
              </div>

              {/* WhatsApp Enquiry CTA */}
              <a
                href={buildProductWhatsAppUrl(
                  product.name,
                  selectedSize || undefined,
                  activeColor.name
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 border border-charcoal/30 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal hover:bg-stone/60"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            </div>

            {/* Fabric / Fit / Details */}
            <div className="mt-9 space-y-5 border-t border-beige pt-7 text-xs">
              <div>
                <h2 className="font-semibold uppercase tracking-[0.18em]">
                  Construction & Details
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-sm text-muted">
                  {product.details.map((detail) => (
                    <li key={detail}>— {detail}</li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-1 gap-4 border-t border-beige pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="font-semibold uppercase tracking-[0.18em]">
                    Material
                  </h3>
                  <p className="mt-1 text-sm text-muted">{product.fabric}</p>
                </div>
                <div>
                  <h3 className="font-semibold uppercase tracking-[0.18em]">
                    Fit Note
                  </h3>
                  <p className="mt-1 text-sm text-muted">{product.fit}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-24 border-t border-beige pt-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              Complete the Silhouette
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
              You May Also Like
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4 sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Shop All
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

