import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/config";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-beige bg-charcoal text-ivory">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="font-display text-3xl font-bold tracking-[0.22em] text-ivory sm:text-4xl"
            >
              NOREVA
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/70">
              Contemporary expression. Distinctive identity. A considered perspective
              on everyday fashion and architectural streetwear designed to stand apart.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 border border-ivory/20 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-ivory/60">
              Concept Store Demo — No Real Payments
            </p>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory/50">
              Shop
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-ivory/80">
              <li>
                <Link href="/shop" className="transition-colors hover:text-ivory">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/new-arrivals"
                  className="transition-colors hover:text-ivory"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/streetwear"
                  className="transition-colors hover:text-ivory"
                >
                  Streetwear
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/essentials"
                  className="transition-colors hover:text-ivory"
                >
                  Essentials
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/outerwear"
                  className="transition-colors hover:text-ivory"
                >
                  Outerwear
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/accessories"
                  className="transition-colors hover:text-ivory"
                >
                  Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Brand Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory/50">
              Brand
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-ivory/80">
              <li>
                <Link href="/about" className="transition-colors hover:text-ivory">
                  About NOREVA
                </Link>
              </li>
              <li>
                <Link href="/lookbook" className="transition-colors hover:text-ivory">
                  Lookbook
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-ivory">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/search" className="transition-colors hover:text-ivory">
                  Search
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Social */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory/50">
              Client Care
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-ivory/80">
              <li>
                <Link
                  href="/shipping-returns"
                  className="transition-colors hover:text-ivory"
                >
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-ivory">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(
                    "Hi NOREVA, I have a question about your collection."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-ivory"
                >
                  WhatsApp Enquiry <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
              <li className="pt-2 flex items-center gap-4 text-xs uppercase tracking-[0.16em] text-ivory/60">
                <a
                  href={SITE_CONFIG.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ivory"
                >
                  Instagram
                </a>
                <a
                  href={SITE_CONFIG.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ivory"
                >
                  TikTok
                </a>
                <a
                  href={SITE_CONFIG.pinterest}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ivory"
                >
                  Pinterest
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/50 sm:flex-row sm:items-center">
          <p>© {year} NOREVA. Fictional contemporary fashion concept store.</p>
          <p>Designed & engineered as a portfolio demonstration.</p>
        </div>
      </div>
    </footer>
  );
}

