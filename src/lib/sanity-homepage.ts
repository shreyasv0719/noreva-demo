import "server-only";
import { isSanityConfigured, sanityClient } from "./sanity";

export interface SanityFeaturedProductRef {
  _id?: string;
  supabaseProductId?: string;
  slug?: string;
}

export interface SanityHomepage {
  heroEyebrow?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroImage?: string;
  heroImageAlt?: string;
  heroMobileImage?: string;
  heroMobileImageAlt?: string;
  heroButtonText?: string;
  heroButtonLink?: string;

  featuredHeading?: string;
  featuredSubtitle?: string;
  featuredProducts?: SanityFeaturedProductRef[];
  featuredCollectionHeading?: string;
  featuredCollectionImage?: string;
  featuredCollectionImageAlt?: string;

  storyEyebrow?: string;
  storyHeading?: string;
  storyDescription?: string;
  storyImage?: string;
  storyImageAlt?: string;

  seoTitle?: string;
  seoDescription?: string;
}

const HOMEPAGE_QUERY = `
  *[_type == "homepage"] | order(_updatedAt desc)[0] {
    heroEyebrow,
    heroTitle,
    heroSubtitle,
    "heroImage": heroImage.asset->url,
    "heroImageAlt": heroImage.alt,
    "heroMobileImage": heroMobileImage.asset->url,
    "heroMobileImageAlt": heroMobileImage.alt,
    heroButtonText,
    heroButtonLink,
    featuredHeading,
    featuredSubtitle,
    featuredProducts[]->{
      _id,
      supabaseProductId,
      "slug": slug.current
    },
    featuredCollectionHeading,
    "featuredCollectionImage": featuredCollectionImage.asset->url,
    "featuredCollectionImageAlt": featuredCollectionImage.alt,
    storyEyebrow,
    storyHeading,
    storyDescription,
    "storyImage": storyImage.asset->url,
    "storyImageAlt": storyImage.alt,
    seoTitle,
    seoDescription
  }
`;

export async function fetchSanityHomepage(): Promise<SanityHomepage | null> {
  if (!isSanityConfigured()) return null;
  try {
    return await sanityClient.fetch<SanityHomepage | null>(
      HOMEPAGE_QUERY,
      {},
      { next: { revalidate: 60, tags: ["sanity-homepage", "sanity"] } }
    );
  } catch (error) {
    console.error("[NOREVA HOMEPAGE] Sanity fetch failed:", error);
    return null;
  }
}
