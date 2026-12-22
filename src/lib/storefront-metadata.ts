import type { Metadata } from "next";
import { SITE_CONFIG } from "./config";
import { isProductImageSource } from "./product-display";

export function storefrontMetadata({ title, description, path, image, noIndex = false }: {
  title: string; description: string; path: string; image?: string; noIndex?: boolean;
}): Metadata {
  const url = new URL(path, SITE_CONFIG.url).toString();
  const preview = new URL(isProductImageSource(image) ? image : "/images/hero-campaign.jpg", SITE_CONFIG.url).toString();
  const socialTitle = title.includes(SITE_CONFIG.name) ? title : title + " — " + SITE_CONFIG.name;
  return {
    title: title.includes(SITE_CONFIG.name) ? { absolute: title } : title, description,
    alternates: { canonical: path },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website", siteName: SITE_CONFIG.name, url, title: socialTitle, description,
      images: [{ url: preview, alt: title + " — NOREVA" }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [preview] },
  };
}
