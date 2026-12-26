import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { storefrontMetadata } from "@/lib/storefront-metadata";
import {
  getCollectionInfo,
} from "@/lib/products";
import { fetchCatalogProducts, fetchCatalogCategories } from "@/lib/catalog";
import { ShopClient } from "@/components/ShopClient";
import { ArrowLeft } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const { collection } = await params;
  const categories = await fetchCatalogCategories();
  const info = categories.find((c) => c.slug === collection) ?? getCollectionInfo(collection);
  if (!info) {
    return { title: "Collection Not Found" };
  }
  return storefrontMetadata({
    title: info.seoTitle || `${info.title} Collection`,
    description:
      info.seoDescription ||
      info.description ||
      `Explore the ${info.title} collection from NOREVA.`,
    path: `/collections/${info.slug}`,
    image: info.image,
  });
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  const categories = await fetchCatalogCategories();
  const info = categories.find((c) => c.slug === collection) ?? getCollectionInfo(collection);
  if (!info) {
    notFound();
  }

  const { products: catalog } = await fetchCatalogProducts();
  const products = catalog.filter((p) => p.category === collection || p.collections.includes(collection));
  const isCategory = categories.some((c) => c.slug === collection);

  return (
    <div>
      {/* Editorial Collection Banner */}
      <section className="relative flex min-h-[46vh] items-end overflow-hidden bg-charcoal pt-28 text-ivory">
        <ProductImage
          src={info.image}
          alt={`${info.title} collection campaign`}
          priority
          sizes="100vw"
          className="object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/40 to-charcoal/30" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-12 sm:px-8 lg:px-12">
          <Link
            href="/shop"
            className="mb-5 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-ivory/80 hover:text-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Shop
          </Link>
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-ivory/75">
            {info.eyebrow}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
            {info.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory/80">
            {info.description}
          </p>
        </div>
      </section>

      {/* Reuse ShopClient cleanly — offset top padding */}
      <div className="-mt-20">
        <ShopClient
          initialProducts={products}
          categories={categories}
          heading={`${info.title} (${products.length})`}
          eyebrow={info.eyebrow}
          description="Use filters and sorting below to refine this collection."
          hideCategoryFilter={isCategory}
          sectionHeading
        />
      </div>
    </div>
  );
}

