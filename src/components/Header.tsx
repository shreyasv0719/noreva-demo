"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/lib/products";
import { SITE_CONFIG } from "@/lib/config";
import { useStore } from "@/context/StoreContext";
import { EDITORIAL_EASE } from "./MotionPrimitives";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlistCount, isHydrated } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setCollectionsOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setSearchQuery("");
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const navTransparent = isHome && !scrolled && !collectionsOpen && !searchOpen;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/lookbook", label: "Lookbook" },
    { href: "/about", label: "About" },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* SECTION 01 — ANNOUNCEMENT BAR */}
      <AnimatePresence initial={false}>
        {showAnnouncement && (
          <motion.div
            initial={{ height: 34, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative overflow-hidden bg-charcoal text-ivory"
          >
            <div className="flex h-[34px] items-center justify-center px-10 text-[10px] font-medium uppercase tracking-[0.22em]">
              <Link
                href="/collections/new-arrivals"
                className="truncate transition-opacity hover:opacity-75"
              >
                {SITE_CONFIG.announcementText}
              </Link>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ivory/60 transition-colors hover:text-ivory"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 02 — NAVIGATION HEADER */}
      <div
        className={`transition-colors duration-300 ${
          navTransparent
            ? "bg-gradient-to-b from-charcoal/55 to-transparent text-ivory"
            : "border-b border-beige/70 bg-ivory/95 text-charcoal backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Left: Mobile Menu Trigger + Wordmark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-1.5 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href="/"
              className="font-display text-lg font-bold tracking-[0.24em] transition-opacity hover:opacity-75 sm:text-xl"
              aria-label="NOREVA Home"
            >
              NOREVA
            </Link>
          </div>

          {/* Center: Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 lg:flex"
          >
            {navLinks.slice(0, 2).map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-70 ${
                    active ? "opacity-100" : "opacity-80"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] ${
                        navTransparent ? "bg-ivory" : "bg-charcoal"
                      }`}
                    />
                  )}
                </Link>
              );
            })}

            {/* Collections Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCollectionsOpen((o) => !o)}
                aria-expanded={collectionsOpen}
                aria-haspopup="menu"
                className={`flex items-center gap-1 py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-70 ${
                  pathname.startsWith("/collections") ? "opacity-100" : "opacity-80"
                }`}
              >
                Collections
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    collectionsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {collectionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    role="menu"
                    className="absolute left-1/2 top-full w-[260px] -translate-x-1/2 pt-4"
                  >
                    <div className="border border-beige bg-ivory p-2 text-charcoal shadow-xl">
                      <Link
                        href="/collections/new-arrivals"
                        role="menuitem"
                        className="flex items-center justify-between px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:bg-stone/70"
                      >
                        <span>New Arrivals</span>
                        <span className="text-[9px] text-cobalt">DROP 04</span>
                      </Link>
                      <Link
                        href="/collections/bestsellers"
                        role="menuitem"
                        className="block px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:bg-stone/70"
                      >
                        Bestsellers
                      </Link>
                      <div className="my-1.5 border-t border-beige/70" />
                      {CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/collections/${cat.slug}`}
                          role="menuitem"
                          className="block px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-muted transition-colors hover:bg-stone/70 hover:text-charcoal"
                        >
                          {cat.title}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLinks.slice(2).map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-[11px] font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-70 ${
                    active ? "opacity-100" : "opacity-80"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] ${
                        navTransparent ? "bg-ivory" : "bg-charcoal"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search / Wishlist / Bag */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className="p-1.5 transition-opacity hover:opacity-70"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${isHydrated ? wishlistCount : 0} items)`}
              className="relative p-1.5 transition-opacity hover:opacity-70"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {isHydrated && wishlistCount > 0 && (
                <span
                  className={`absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold ${
                    navTransparent
                      ? "bg-ivory text-charcoal"
                      : "bg-charcoal text-ivory"
                  }`}
                >
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={`Shopping bag (${isHydrated ? cartCount : 0} items)`}
              className="relative flex items-center gap-1.5 p-1.5 transition-opacity hover:opacity-70"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {isHydrated && cartCount > 0 && (
                <span
                  className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-semibold ${
                    navTransparent
                      ? "bg-ivory text-charcoal"
                      : "bg-charcoal text-ivory"
                  }`}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Inline Expanding Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="overflow-hidden border-t border-beige bg-ivory text-charcoal"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="mx-auto flex max-w-[1440px] items-center gap-3 px-5 py-4 sm:px-8 lg:px-12"
              >
                <Search className="h-4 w-4 shrink-0 text-muted" />
                <label htmlFor="header-search-input" className="sr-only">
                  Search NOREVA products
                </label>
                <input
                  id="header-search-input"
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search coats, hoodies, essentials, accessories..."
                  className="w-full bg-transparent text-sm text-charcoal placeholder:text-muted/70 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-charcoal px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-ivory transition-opacity hover:opacity-85"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 text-muted hover:text-charcoal"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-charcoal/50 backdrop-blur-[2px] lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-[85vw] max-w-sm flex-col justify-between bg-ivory p-6 text-charcoal shadow-2xl lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between border-b border-beige pb-5">
                  <span className="font-display text-lg font-bold tracking-[0.24em]">
                    NOREVA
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-1.5"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="mt-8 flex flex-col gap-5">
                  {[
                    { href: "/", label: "Home" },
                    { href: "/shop", label: "Shop All" },
                    { href: "/collections/new-arrivals", label: "New Arrivals" },
                    { href: "/lookbook", label: "Lookbook" },
                    { href: "/about", label: "About NOREVA" },
                    { href: "/contact", label: "Contact" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="font-display text-2xl font-medium tracking-tight transition-opacity hover:opacity-65"
                    >
                      {item.label}
                    </Link>
                  ))}

                  <div className="mt-2 border-t border-beige pt-5">
                    <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
                      Collections
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/collections/${cat.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="text-sm text-charcoal/80 hover:text-charcoal"
                        >
                          {cat.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                </nav>
              </div>

              <div className="flex items-center justify-between border-t border-beige pt-5 text-xs uppercase tracking-[0.16em]">
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <Heart className="h-4 w-4" />
                  Wishlist ({isHydrated ? wishlistCount : 0})
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Bag ({isHydrated ? cartCount : 0})
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

