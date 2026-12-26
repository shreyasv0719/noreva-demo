import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRelatedProducts } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchCatalogProducts, fetchProductBySlug } from "@/lib/catalog";
import { SITE_CONFIG } from "@/lib/config";
import { storefrontMetadata } from "@/lib/storefront-metadata";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return storefrontMetadata({
    title: product.seoTitle || product.name,
    description:
      product.seoDescription ||
      [product.subtitle, product.description].filter(Boolean).join(" — "),
    path: `/product/${product.slug}`,
    image: product.images[0],
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) {
    const { source } = await fetchCatalogProducts();
    if (source === "local-fallback" && isSupabaseConfigured()) {
      return (
        <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-36">
          <h1 className="font-display text-3xl font-bold">Catalogue temporarily unavailable</h1>
          <p className="mt-3 text-sm text-muted">This piece cannot be checked while the live catalogue is unavailable. Please try again later.</p>
        </div>
      );
    }
    notFound();
  }

  const { products } = await fetchCatalogProducts();
  const related = getRelatedProducts(product, 4, products);

  // Accurate Product + Breadcrumb JSON-LD (no invented reviews/ratings)
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((img) => new URL(img, SITE_CONFIG.url).toString()),
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: SITE_CONFIG.name,
    },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: SITE_CONFIG.currency,
      url: `${SITE_CONFIG.url}/product/${product.slug}`,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_CONFIG.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Shop",
        item: `${SITE_CONFIG.url}/shop`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${SITE_CONFIG.url}/product/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} related={related} />
    </>
  );
}

