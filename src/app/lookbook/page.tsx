import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { fetchCatalogLookbook, fetchCatalogProducts } from "@/lib/catalog";
import { fetchSanityLookbook } from "@/lib/sanity-lookbook";

export const revalidate = 60;

export const metadata: Metadata = storefrontMetadata({
  title: "Lookbook — Season 04",
  description: "Explore the NOREVA Season 04 editorial lookbook, featuring contemporary streetwear and textured outerwear.",
  path: "/lookbook",
});

export default async function LookbookPage() {
  const [{ products }, entries] = await Promise.all([
    fetchCatalogProducts(),
    fetchCatalogLookbook(),
  ]);
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      {/* Header */}
      <div className="border-b border-beige pb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
          Visual Archive / AW26
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
            The{" "}
            <span className="font-serif font-normal italic">Lookbook.</span>
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Eight editorial frames exploring proportion, contrast, and stillness
            across Season 04. Click any featured piece below a frame to view it.
          </p>
        </div>
      </div>

      {/* Editorial Asymmetric Grid */}
      <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-12">
        {entries.map((entry, idx) => {
          const colClass =
            entry.aspect === "landscape"
              ? "md:col-span-12"
              : idx % 3 === 1
              ? "md:col-span-7"
              : "md:col-span-5";
          const aspectClass =
            entry.aspect === "landscape"
              ? "aspect-[16/9]"
              : entry.aspect === "tall"
              ? "aspect-[3/4]"
              : "aspect-[4/5]";

          const featuredProducts = entry.featuredSlugs
            .map((slug) => products.find((p) => p.slug === slug))
            .filter(Boolean);

          return (
            <article key={entry.id} className={colClass}>
              <div
                className={`group relative w-full overflow-hidden bg-stone ${aspectClass}`}
              >
                <Image
                  src={entry.image}
                  alt={entry.imageAlt || `${entry.title} — ${entry.lookNumber}`}
                  fill
                  priority={idx < 2}
                  sizes={
                    entry.aspect === "landscape"
                      ? "100vw"
                      : "(max-width: 768px) 100vw, 58vw"
                  }
                  className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 border-b border-beige pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
                    {entry.lookNumber} — {entry.collection}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight">
                    {entry.title}
                  </h2>
                  <p className="mt-1 max-w-lg text-sm text-muted">
                    {entry.caption}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {featuredProducts.map((product) =>
                    product ? (
                      <Link
                        key={product.id}
                        href={`/product/${product.slug}`}
                        className="inline-flex items-center gap-1 border border-beige px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-charcoal hover:bg-stone/60"
                      >
                        {product.name}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ) : null
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

