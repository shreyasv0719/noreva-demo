import "server-only";
import { isSanityConfigured, sanityClient } from "./sanity";
import type { CategorySlug, LookbookEntry } from "./products";
import { isProductImageSource } from "./product-display";

interface RawSanityLookbook {
  _id: string;
  lookNumber?: string;
  title?: string;
  caption?: string;
  collection?: string;
  image?: string;
  imageAlt?: string;
  aspect?: string;
  displayOrder?: number;
  isActive?: boolean;
  featuredSlugs?: Array<string | null>;
}

const SANITY_LOOKBOOK_QUERY = `
  *[_type == "lookbook" && isActive != false]
  | order(coalesce(displayOrder, 999) asc, _createdAt asc) {
    _id,
    lookNumber,
    title,
    caption,
    collection,
    "image": image.asset->url,
    "imageAlt": image.alt,
    aspect,
    displayOrder,
    isActive,
    "featuredSlugs": featuredProducts[]->slug.current
  }
`;

const VALID_COLLECTIONS = new Set<CategorySlug>([
  "streetwear",
  "essentials",
  "outerwear",
  "accessories",
]);

const VALID_ASPECTS = new Set<LookbookEntry["aspect"]>([
  "portrait",
  "landscape",
  "tall",
  "square",
]);

export async function fetchSanityLookbook(): Promise<
  (LookbookEntry & { imageAlt?: string })[]
> {
  if (!isSanityConfigured()) return [];
  try {
    const rows = await sanityClient.fetch<RawSanityLookbook[]>(
      SANITY_LOOKBOOK_QUERY,
      {},
      { next: { revalidate: 60, tags: ["sanity-lookbook", "sanity"] } }
    );
    if (!Array.isArray(rows) || rows.length === 0) return [];

    return rows
      .filter((row) => isProductImageSource(row.image))
      .map((row, index) => ({
        id: row._id,
        lookNumber: row.lookNumber?.trim() || `LOOK ${String(index + 1).padStart(2, "0")}`,
        title: row.title?.trim() || `Look ${index + 1}`,
        caption: row.caption?.trim() || "",
        image: row.image!,
        imageAlt: row.imageAlt?.trim() || undefined,
        collection: VALID_COLLECTIONS.has(row.collection as CategorySlug)
          ? (row.collection as CategorySlug)
          : "outerwear",
        aspect: VALID_ASPECTS.has(row.aspect as LookbookEntry["aspect"])
          ? (row.aspect as LookbookEntry["aspect"])
          : "portrait",
        featuredSlugs: Array.isArray(row.featuredSlugs)
          ? [...new Set(row.featuredSlugs.filter((s): s is string => typeof s === "string" && s.length > 0))]
          : [],
      }));
  } catch (error) {
    console.error("[NOREVA SANITY LOOKBOOK]", error);
    return [];
  }
}
