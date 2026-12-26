"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { LOOKBOOK_ENTRIES, type CollectionInfo, type LookbookEntry, type Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import { ProductImage } from "./ProductImage";
import type { SanityHomepage } from "@/lib/sanity-homepage";
import {
  EDITORIAL_EASE,
  MaskReveal,
  RevealText,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

export function HomeClient({
  products,
  categories,
  homepage,
  lookbook,
}: {
  products: Product[];
  categories: CollectionInfo[];
  homepage: SanityHomepage | null;
  lookbook?: LookbookEntry[];
}) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const heroImageY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);

  const [email, setEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<
    "idle" | "error" | "success"
  >("idle");
  const [newsletterMessage, setNewsletterMessage] = useState("");

  const selectedFeatured = (() => {
    const refs = homepage?.featuredProducts ?? [];
    if (refs.length === 0) {
      return products.filter((p) => p.isFeatured ?? p.isNew);
    }
    const seen = new Set<string>();
    const matched: Product[] = [];
    for (const ref of refs) {
      if (!ref) continue;
      const found = products.find(
        (product) =>
          (ref.supabaseProductId && product.id === ref.supabaseProductId) ||
          (ref.slug && product.slug === ref.slug)
      );
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        matched.push(found);
      }
    }
    return matched.length > 0
      ? matched
      : products.filter((p) => p.isFeatured ?? p.isNew);
  })();
  const featured =
    selectedFeatured.length > 0
      ? selectedFeatured.slice(0, 4)
      : products.slice(0, 4);
  const showcase = products.slice(0, 8);
  const activeLookbook = lookbook && lookbook.length > 0 ? lookbook : LOOKBOOK_ENTRIES;
  const lookbookPreview =
    activeLookbook.length >= 5
      ? activeLookbook.slice(1, 5)
      : activeLookbook.slice(0, 4);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      setNewsletterState("error");
      setNewsletterMessage("Please enter a valid email address.");
      return;
    }
    setNewsletterState("success");
    setNewsletterMessage(
      `Demo mode: "${trimmed}" passed validation. No email was stored or sent to a real mailing list.`
    );
    setEmail("");
  };

  const marqueeText =
    "NOT MADE TO FIT IN. MADE TO STAND OUT. NOREVA. BEYOND THE ORDINARY. ";

  return (
    <div className="bg-ivory text-charcoal">
      {/* SECTION 03 — CINEMATIC HERO */}
      <section
        ref={heroRef}
        className="relative flex min-h-[96svh] w-full flex-col justify-end overflow-hidden bg-charcoal text-ivory"
      >
        {/* Background Editorial Photo */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { scale: heroImageScale, y: heroImageY }
          }
          className="absolute inset-0"
        >
          <Image
            src={homepage?.heroImage || "/images/hero-campaign.jpg"}
            alt="NOREVA monochrome editorial campaign featuring two models in oversized tailored coats"
            fill
            unoptimized
            priority
            sizes="100vw"
            className="hidden object-cover object-center md:block"
          />
          {homepage?.heroMobileImage && (
            <Image
              src={homepage.heroMobileImage}
              alt="NOREVA mobile editorial campaign"
              fill
              unoptimized
              priority
              sizes="100vw"
              className="object-cover object-center md:hidden"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-charcoal/35" />
        </motion.div>

        {/* Top-left / top-right small editorial callouts */}
        <div className="pointer-events-none absolute inset-x-0 top-28 z-10 hidden justify-between px-8 text-[10px] font-medium uppercase tracking-[0.26em] text-ivory/75 sm:flex lg:top-32 lg:px-12">
          <span>Issue 04 — Autumn / Winter</span>
          <span>Contemporary Streetwear Atelier</span>
        </div>

        {/* Center/Bottom Oversized Layered Typography */}
        <motion.div
          style={prefersReduced ? undefined : { y: heroTextY }}
          className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-14 pt-36 sm:px-8 sm:pb-16 lg:px-12 lg:pb-20"
        >
          <motion.p
            initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: EDITORIAL_EASE }}
            className="mb-3 font-serif text-lg italic tracking-wide text-ivory/85 sm:text-xl"
          >
            {homepage?.heroEyebrow || "NOREVA — Season 04 Campaign"}
          </motion.p>

          <motion.h1
            initial={prefersReduced ? undefined : { opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: EDITORIAL_EASE }}
            className="font-display text-[clamp(3.2rem,9.8vw,8.75rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] text-ivory"
          >
            {homepage?.heroTitle || "Beyond the Ordinary."}
          </motion.h1>

          <motion.div
            initial={prefersReduced ? undefined : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.45, ease: EDITORIAL_EASE }}
            className="mt-8 flex flex-col items-start justify-between gap-8 border-t border-ivory/25 pt-6 sm:flex-row sm:items-end"
          >
            <p className="max-w-md text-sm leading-relaxed text-ivory/80 sm:text-base">
              {homepage?.heroSubtitle ||
                "Contemporary expression. Distinctive identity. A different perspective on everyday fashion."}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={homepage?.heroButtonLink || "/shop"}
                className="inline-flex items-center gap-2 bg-ivory px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal transition-all hover:bg-stone"
              >
                {homepage?.heroButtonText || "Explore Collection"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 border border-ivory/50 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-all hover:border-ivory hover:bg-ivory/10"
              >
                Discover Noreva
              </Link>
            </div>
          </motion.div>

          {/* Subtle scroll indicator */}
          <div className="mt-8 hidden items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-ivory/60 sm:flex">
            <ArrowDown className="h-3 w-3 animate-bounce" />
            Scroll to explore
          </div>
        </motion.div>
      </section>

      {/* SECTION 04 — BRAND MARQUEE */}
      <div
        aria-label="Brand statement marquee"
        className="overflow-hidden border-y border-charcoal bg-charcoal py-3.5 text-ivory"
      >
        <div className="animate-noreva-marquee flex items-center whitespace-nowrap">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="mx-6 font-display text-xs font-medium uppercase tracking-[0.28em] sm:text-sm"
            >
              {marqueeText}
              <span className="mx-6 inline-block h-1.5 w-1.5 rounded-full bg-cobalt align-middle" />
            </span>
          ))}
        </div>
      </div>

      {/* SECTION 05 — NEW COLLECTION */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <RevealText className="flex flex-col items-start justify-between gap-6 border-b border-beige pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              01 / Featured Collection
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase leading-[0.98] tracking-[-0.03em] sm:text-5xl">
              {homepage?.featuredHeading || "Featured pieces."}
            </h2>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <p className="max-w-xs text-sm text-muted sm:text-right">
              {homepage?.featuredSubtitle ||
                "Explore featured NOREVA pieces and architectural silhouettes."}
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal underline underline-offset-4 transition-opacity hover:opacity-65"
            >
              View Catalogue <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </RevealText>

        <StaggerGroup className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {featured.map((product, idx) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} priority={idx < 2} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* SECTION 06 — SHOP BY CATEGORY */}
      <section className="border-y border-beige bg-stone/45 py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <RevealText className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
                02 / Curated Wardrobes
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal underline underline-offset-4 hover:opacity-65"
            >
              Browse All 12 Pieces <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </RevealText>

          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <StaggerItem key={category.slug}>
                <Link
                  href={`/collections/${category.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden bg-charcoal"
                >
                  <ProductImage
                    src={category.image}
                    alt={`${category.title} collection`}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/15 to-transparent transition-opacity duration-500 group-hover:from-charcoal/90" />

                  <div className="absolute inset-x-0 bottom-0 flex flex-col p-6 text-ivory">
                    <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-ivory/75">
                      {category.eyebrow}
                    </span>
                    <div className="mt-1.5 flex items-center justify-between">
                      <h3 className="font-display text-2xl font-bold uppercase tracking-tight">
                        {category.title}
                      </h3>
                      <span className="flex h-8 w-8 items-center justify-center border border-ivory/40 transition-colors group-hover:bg-ivory group-hover:text-charcoal">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION 07 — EDITORIAL CAMPAIGN */}
      <section className="relative overflow-hidden bg-charcoal text-ivory">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative aspect-[4/5] w-full overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[680px]">
            <MaskReveal className="relative h-full w-full">
              <Image
                src={homepage?.featuredCollectionImage || "/images/cat-outerwear.jpg"}
                alt={homepage?.featuredCollectionHeading || "NOREVA editorial campaign"}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-top"
              />
            </MaskReveal>
          </div>

          <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-5 lg:p-16">
            <RevealText>
              <span className="inline-block border border-ivory/25 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-ivory/75">
                Editorial Campaign — AW26
              </span>
              <h2 className="mt-8 font-display text-4xl font-bold uppercase leading-[0.95] tracking-[-0.03em] sm:text-5xl xl:text-6xl">
                {homepage?.featuredCollectionHeading || "Style isn't a set of rules."}{" "}
                <span className="font-serif font-normal italic text-beige">
                  {homepage?.featuredCollectionHeading ? "" : "Break them."}
                </span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-ivory/75 sm:text-base">
                Sharp shoulders meet soft jersey. Monochrome wool meets a single
                strike of electric cobalt. Every piece in Season 04 is designed to
                layer without friction and stand apart without shouting.
              </p>
            </RevealText>

            <RevealText delay={0.15} className="mt-12 border-t border-ivory/20 pt-8">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/collections/outerwear"
                  className="inline-flex items-center gap-2 bg-ivory px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-stone"
                >
                  Shop Outerwear
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/lookbook"
                  className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory underline underline-offset-4 hover:opacity-75"
                >
                  Explore Lookbook
                </Link>
              </div>
            </RevealText>
          </div>
        </div>
      </section>

      {/* SECTION 08 — BESTSELLERS / PRODUCT SHOWCASE */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <RevealText className="flex flex-col items-start justify-between gap-4 border-b border-beige pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              03 / Signature Archive
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
              Catalogue Showcase
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 bg-charcoal px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-85"
          >
            View Full Catalogue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </RevealText>

        <StaggerGroup className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {showcase.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* SECTION 09 — BRAND STORY */}
      <section className="border-y border-beige bg-ivory-light py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <RevealText>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
                {homepage?.storyEyebrow || "04 / Our Philosophy"}
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold uppercase leading-[0.95] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
                {homepage?.storyHeading || "More than what you wear."}
              </h2>
              <p className="mt-7 max-w-lg text-base leading-relaxed text-charcoal/85">
                {homepage?.storyDescription ||
                  "NOREVA was born from a quiet frustration with disposable trends. We design contemporary clothing as wearable architecture — distinctive silhouettes built for personal expression."}
              </p>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
                Every garment begins with proportion and texture. No oversized logos,
                no seasonal noise — just distinctive silhouettes built for personal
                expression.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 border-b border-charcoal pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-65"
                >
                  Read Our Story <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <div className="flex gap-8 text-xs">
                  <div>
                    <span className="block font-display text-xl font-bold">
                      320–540
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-muted">
                      GSM Fabrics
                    </span>
                  </div>
                  <div>
                    <span className="block font-display text-xl font-bold">
                      Season 04
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-muted">
                      Current Drop
                    </span>
                  </div>
                </div>
              </div>
            </RevealText>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <MaskReveal className="relative aspect-[3/4] w-full overflow-hidden bg-stone sm:mx-auto sm:max-w-lg lg:max-w-none">
              <Image
                src={homepage?.storyImage || "/images/brand-story.jpg"}
                alt="NOREVA sunlit atelier studio portrait in heavyweight ivory fleece"
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-top"
              />
            </MaskReveal>
          </div>
        </div>
      </section>

      {/* SECTION 10 — LOOKBOOK PREVIEW */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <RevealText className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              05 / Visual Archive
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
              The Lookbook
            </h2>
          </div>
          <Link
            href="/lookbook"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal underline underline-offset-4 hover:opacity-65"
          >
            Open Full Gallery <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </RevealText>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
          {lookbookPreview.map((entry, idx) => {
            const spans = [
              "md:col-span-5 aspect-[3/4]",
              "md:col-span-7 aspect-[4/3] md:aspect-auto md:min-h-[460px]",
              "md:col-span-7 aspect-[4/3] md:aspect-auto md:min-h-[420px]",
              "md:col-span-5 aspect-[3/4]",
            ];
            return (
              <Link
                key={entry.id}
                href="/lookbook"
                className={`group relative overflow-hidden bg-stone ${spans[idx]}`}
              >
                <Image
                  src={entry.image}
                  alt={entry.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-ivory sm:p-7">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-ivory/75">
                      {entry.lookNumber}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
                      {entry.title}
                    </h3>
                  </div>
                  <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION 11 — NEWSLETTER */}
      <section className="border-t border-beige bg-stone/60 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl px-5 text-center sm:px-8">
          <RevealText>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              NOREVA Dispatch
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
              Stay in the{" "}
              <span className="font-serif font-normal italic">frame.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
              Be the first to discover new drops, collections and editorial stories.
            </p>

            <form
              onSubmit={handleNewsletter}
              noValidate
              className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (newsletterState !== "idle") setNewsletterState("idle");
                }}
                placeholder="your@email.com"
                className="flex-1 border border-charcoal/25 bg-ivory px-4 py-3.5 text-sm text-charcoal placeholder:text-muted/70 focus:border-charcoal focus:outline-none"
              />
              <button
                type="submit"
                className="bg-charcoal px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-85"
              >
                Subscribe
              </button>
            </form>

            {newsletterState === "error" && (
              <p
                role="alert"
                className="mt-3 text-xs font-medium text-terracotta"
              >
                {newsletterMessage}
              </p>
            )}
            {newsletterState === "success" && (
              <p
                role="status"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-charcoal"
              >
                <Check className="h-3.5 w-3.5" />
                {newsletterMessage}
              </p>
            )}

            <p className="mt-4 text-[10px] uppercase tracking-[0.16em] text-muted/80">
              Frontend demo only — no real email addresses are stored or transmitted.
            </p>
          </RevealText>
        </div>
      </section>
    </div>
  );
}
