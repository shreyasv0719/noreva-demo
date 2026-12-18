"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/products";
import { buildWhatsAppUrl } from "@/lib/config";

export function CartClient() {
  const {
    cart,
    subtotal,
    cartCount,
    isHydrated,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore();
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const shippingEstimate = subtotal >= 250 || subtotal === 0 ? 0 : 18;
  const total = subtotal + shippingEstimate;

  const bagWhatsAppSummary = cart
    .map(
      (item) =>
        `• ${item.name} (${item.size} / ${item.color}) × ${item.quantity}`
    )
    .join("\n");

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-36 sm:px-8 lg:px-12">
        <div className="h-12 w-64 animate-pulse bg-stone" />
        <div className="mt-10 h-64 w-full animate-pulse bg-stone/60" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <div className="border-b border-beige pb-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
          Shopping Bag
        </p>
        <div className="mt-2 flex items-end justify-between">
          <h1 className="font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
            Your Bag ({cartCount})
          </h1>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted underline underline-offset-4 hover:text-terracotta"
            >
              Clear Bag
            </button>
          )}
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="my-16 flex flex-col items-center justify-center border border-dashed border-beige py-24 text-center">
          <ShoppingBag className="h-10 w-10 text-muted/60" strokeWidth={1.3} />
          <h2 className="mt-5 font-display text-2xl font-bold uppercase">
            Your bag is empty.
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Discover our latest architectural streetwear, refined essentials,
            and minimalist accessories.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 bg-charcoal px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:opacity-85"
          >
            Continue Shopping <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Items List */}
          <div className="divide-y divide-beige lg:col-span-8">
            {cart.map((item) => (
              <article
                key={item.key}
                className="flex gap-5 py-6 first:pt-0 sm:gap-6"
              >
                <Link
                  href={`/product/${item.slug}`}
                  className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden bg-stone sm:w-28"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="120px"
                    className="object-cover object-top"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-display text-base font-semibold leading-snug hover:opacity-70 sm:text-lg"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted">
                        <span>Size: {item.size}</span>
                        <span className="flex items-center gap-1.5">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-charcoal/20"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          {item.color}
                        </span>
                      </div>
                    </div>

                    <p className="font-medium text-charcoal">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <div className="flex items-center border border-beige bg-ivory-light">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="px-3 py-2 text-charcoal/70 hover:text-charcoal"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity + 1)
                        }
                        aria-label={`Increase quantity of ${item.name}`}
                        className="px-3 py-2 text-charcoal/70 hover:text-charcoal"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.name} from bag`}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-terracotta"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="border border-beige bg-ivory-light p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight">
                Order Summary
              </h2>

              <div className="mt-6 space-y-3 border-b border-beige pb-5 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="text-charcoal">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Estimated Shipping</span>
                  <span className="text-charcoal">
                    {shippingEstimate === 0
                      ? "Complimentary"
                      : formatPrice(shippingEstimate)}
                  </span>
                </div>
                {shippingEstimate > 0 && (
                  <p className="text-[11px] text-muted">
                    Demo note: Free shipping applies on orders $250+.
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                  Total
                </span>
                <span className="font-display text-2xl font-bold">
                  {formatPrice(total)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="mt-7 w-full bg-charcoal py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-90"
              >
                Proceed to Demo Checkout
              </button>

              <a
                href={buildWhatsAppUrl(
                  `Hi NOREVA, I'd like to enquire about my bag:\n${bagWhatsAppSummary}\nEstimated Total: ${formatPrice(total)}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 border border-charcoal/30 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire Bag on WhatsApp
              </a>

              <p className="mt-4 text-center text-[10px] uppercase tracking-[0.14em] text-muted">
                Demo store only — no real payment is processed.
              </p>

              <Link
                href="/shop"
                className="mt-5 block text-center text-xs uppercase tracking-[0.16em] text-charcoal underline underline-offset-4 hover:opacity-65"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Demo Checkout Modal */}
      {demoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-checkout-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/60 p-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-md border border-beige bg-ivory p-8 shadow-2xl">
            <div className="inline-flex h-10 w-10 items-center justify-center bg-charcoal text-ivory">
              <Check className="h-5 w-5" />
            </div>
            <h2
              id="demo-checkout-title"
              className="mt-5 font-display text-2xl font-bold uppercase"
            >
              Demo Checkout Flow
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              This is a frontend concept demonstration for NOREVA. No real
              payment information is collected and no real order is placed.
            </p>
            <div className="mt-5 border-t border-beige pt-4 text-xs text-muted">
              <div className="flex justify-between">
                <span>Items in bag:</span>
                <span className="font-medium text-charcoal">{cartCount}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span>Estimated total:</span>
                <span className="font-medium text-charcoal">
                  {formatPrice(total)}
                </span>
              </div>
            </div>
            <div className="mt-7 flex flex-col gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  `Hi NOREVA, I'd like to enquire about my demo bag:\n${bagWhatsAppSummary}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-charcoal py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:opacity-85"
              >
                <MessageCircle className="h-4 w-4" />
                Send Enquiry on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="border border-beige py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal hover:border-charcoal"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

