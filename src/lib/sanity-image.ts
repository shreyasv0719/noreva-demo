import imageUrlBuilder from "@sanity/image-url";
import { sanityClient } from "./sanity";

const builder = imageUrlBuilder(sanityClient);

export function sanityImage(source: Parameters<typeof builder.image>[0]) {
  return builder.image(source).auto("format").url();
}
