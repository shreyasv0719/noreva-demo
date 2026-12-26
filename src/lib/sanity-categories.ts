import "server-only";
import { isSanityConfigured, sanityClient } from "./sanity";

export interface SanityCategory {
  title?: string;
  slug?: string;
  eyebrow?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  accent?: string;
  displayOrder?: number;
  isActive?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

const SANITY_CATEGORIES_QUERY = `
  *[_type == "category" && defined(slug.current)]
  | order(coalesce(displayOrder, 999) asc, title asc) {
    title,
    "slug": slug.current,
    eyebrow,
    description,
    "image": image.asset->url,
    "imageAlt": image.alt,
    accent,
    displayOrder,
    isActive,
    seoTitle,
    seoDescription
  }
`;

export async function fetchSanityCategories(): Promise<SanityCategory[]> {
  if (!isSanityConfigured()) return [];
  try {
    return await sanityClient.fetch<SanityCategory[]>(
      SANITY_CATEGORIES_QUERY,
      {},
      { next: { revalidate: 60, tags: ["sanity-categories", "sanity"] } }
    );
  } catch (error) {
    console.error("[NOREVA SANITY CATEGORIES]", error);
    return [];
  }
}

