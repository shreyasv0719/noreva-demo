import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = storefrontMetadata({
  title: "About NOREVA",
  description: "Discover NOREVA’s creative philosophy, textile discipline and architectural design direction.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="bg-ivory text-charcoal">
      {/* Editorial Header */}
      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-32 sm:px-8 lg:px-12 lg:pt-40">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
          About the House
        </p>
        <h1 className="mt-3 max-w-4xl font-display text-4xl font-bold uppercase leading-[0.94] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
          Designed to stand apart.{" "}
          <span className="font-serif font-normal italic">
            Built to stay.
          </span>
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          NOREVA is a fictional contemporary fashion label created around a
          simple discipline: strip away loud branding, refine the proportion, and
          let silhouette, weight, and calm confidence carry the statement.
        </p>
      </section>

      {/* Full-bleed Campaign Break */}
      <section className="relative aspect-[16/9] max-h-[75vh] w-full overflow-hidden bg-charcoal">
        <Image
          src="/images/hero-campaign.jpg"
          alt="NOREVA editorial campaign in brutalist concrete setting"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </section>

      {/* Manifesto Split */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-28">
        <div className="lg:col-span-5">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone">
            <Image
              src="/images/brand-story.jpg"
              alt="NOREVA studio garment photography"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-top"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
            01 / Creative Direction
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold uppercase tracking-[-0.02em] sm:text-5xl">
            Wear beyond ordinary.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal/85">
            Every NOREVA collection balances two worlds: the sharp composure of
            editorial tailoring and the lived-in ease of contemporary streetwear.
            Warm ivory, stone grey, and deep charcoal form our permanent foundation,
            interrupted selectively by electric cobalt, terracotta, and sun-washed
            ochre.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-beige pt-10 sm:grid-cols-3">
            <div>
              <span className="font-display text-2xl font-bold">01</span>
              <h3 className="mt-2 text-xs font-semibold uppercase tracking-[0.18em]">
                Proportion First
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Boxy shoulders, elongated columns, and generous drapes calibrated
                to layer effortlessly.
              </p>
            </div>
            <div>
              <span className="font-display text-2xl font-bold">02</span>
              <h3 className="mt-2 text-xs font-semibold uppercase tracking-[0.18em]">
                Heavyweight Feel
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                From 320 GSM dry-hand cotton tees to 540 GSM wool-blend overcoats
                designed to hold shape.
              </p>
            </div>
            <div>
              <span className="font-display text-2xl font-bold">03</span>
              <h3 className="mt-2 text-xs font-semibold uppercase tracking-[0.18em]">
                Quiet Identity
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Minimal branding puts focus back on the wearer, their movement,
                and their own expression.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-charcoal px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-85"
            >
              Explore the Catalogue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/lookbook"
              className="inline-flex items-center gap-2 border border-charcoal/30 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:border-charcoal"
            >
              View Lookbook
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

