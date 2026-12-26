
import { defineType, defineField, defineArrayMember } from "sanity";

export const product = defineType({
  name: "product",
  title: "Product",
  type: "document",

  groups: [
    { name: "basic", title: "Basic Information", default: true },
    { name: "pricing", title: "Pricing & Stock" },
    { name: "media", title: "Images & Media" },
    { name: "details", title: "Product Details" },
    { name: "organisation", title: "Organisation" },
    { name: "seo", title: "SEO" },
  ],

  fields: [
    // BASIC INFORMATION
    defineField({
      name: "name",
      title: "Product Name",
      type: "string",
      group: "basic",
      validation: (Rule) => Rule.required().max(100),
    }),
    defineField({
      name: "slug",
      title: "URL Slug",
      type: "slug",
      group: "basic",
      options: {
        source: "name",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "supabaseProductId",
      title: "Internal Product ID",
      type: "string",
      group: "basic",
      description: "Internal connection to the existing store product. Clients normally should not edit this.",
      readOnly: true,
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
      group: "basic",
      validation: (Rule) => Rule.max(150),
    }),
    defineField({
      name: "description",
      title: "Product Description",
      type: "text",
      rows: 5,
      group: "basic",
    }),

    // PRICING AND STOCK
    defineField({
      name: "price",
      title: "Price (INR)",
      type: "number",
      group: "pricing",
      description: "Display reference price. Live checkout charges always use the verified price in Supabase.",
      validation: (Rule) => Rule.required().min(0),
    }),
    defineField({
      name: "originalPrice",
      title: "Original Price (INR)",
      type: "number",
      group: "pricing",
      description: "Optional crossed-out price shown when an item is on sale.",
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: "stockQuantity",
      title: "Stock Quantity",
      type: "number",
      group: "pricing",
      initialValue: 0,
      description: "Inventory reference. Live order stock checks are enforced by Supabase at checkout.",
      validation: (Rule) => Rule.required().integer().min(0),
    }),
    defineField({
      name: "sizes",
      title: "Available Sizes",
      type: "array",
      group: "pricing",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "outOfStockSizes",
      title: "Out of Stock Sizes",
      type: "array",
      group: "pricing",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "colors",
      title: "Colours",
      type: "array",
      group: "pricing",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Colour Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "hex",
              title: "Hex Colour",
              type: "string",
              validation: (Rule) =>
                Rule.regex(/^#([0-9A-Fa-f]{6})$/, {
                  name: "hex colour",
                }),
            }),
          ],
          preview: {
            select: { title: "name", subtitle: "hex" },
          },
        }),
      ],
    }),

    // IMAGES AND MEDIA
    defineField({
      name: "images",
      title: "Product Images",
      type: "array",
      group: "media",
      description: "Upload multiple product images. The first image is used as the main product image.",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alternative Text",
              type: "string",
              description: "Describe the image for accessibility and search engines.",
            }),
          ],
        }),
      ],
      validation: (Rule) => Rule.min(1),
    }),

    // PRODUCT DETAILS
    defineField({
      name: "fabric",
      title: "Fabric",
      type: "string",
      group: "details",
    }),
    defineField({
      name: "fit",
      title: "Fit",
      type: "string",
      group: "details",
    }),
    defineField({
      name: "details",
      title: "Product Features",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
    }),

    // ORGANISATION
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      group: "organisation",
      to: [{ type: "category" }],
    }),
    defineField({
      name: "collections",
      title: "Collections",
      type: "array",
      group: "organisation",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "isActive",
      title: "Active",
      type: "boolean",
      group: "organisation",
      initialValue: true,
    }),
    defineField({
      name: "isFeatured",
      title: "Featured Product",
      type: "boolean",
      group: "organisation",
      initialValue: false,
    }),
    defineField({
      name: "isNew",
      title: "New Arrival",
      type: "boolean",
      group: "organisation",
      initialValue: false,
    }),
    defineField({
      name: "isBestseller",
      title: "Bestseller",
      type: "boolean",
      group: "organisation",
      initialValue: false,
    }),
    defineField({
      name: "isSale",
      title: "On Sale",
      type: "boolean",
      group: "organisation",
      initialValue: false,
    }),
    defineField({
      name: "popularity",
      title: "Popularity",
      type: "number",
      group: "organisation",
      initialValue: 0,
    }),
    defineField({
      name: "releaseDate",
      title: "Release Date",
      type: "date",
      group: "organisation",
    }),

    // SEO
    defineField({
      name: "seoTitle",
      title: "SEO Title",
      type: "string",
      group: "seo",
      description: "Title displayed in search engine results.",
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO Description",
      type: "text",
      rows: 3,
      group: "seo",
      description: "Short description for search engine results.",
      validation: (Rule) => Rule.max(160),
    }),
  ],

  orderings: [
    {
      title: "Popularity (Highest First)",
      name: "popularityDesc",
      by: [{ field: "popularity", direction: "desc" }],
    },
    {
      title: "Product Name (A–Z)",
      name: "nameAsc",
      by: [{ field: "name", direction: "asc" }],
    },
    {
      title: "Release Date (Newest First)",
      name: "releaseDateDesc",
      by: [{ field: "releaseDate", direction: "desc" }],
    },
  ],

  preview: {
    select: {
      title: "name",
      subtitle: "subtitle",
      price: "price",
      isActive: "isActive",
      media: "images.0",
    },
    prepare({ title, subtitle, price, isActive, media }) {
      const hiddenLabel = isActive === false ? " [Hidden]" : "";
      const priceLabel = typeof price === "number" ? `₹${price}` : "";
      return {
        title: `${title || "Untitled Product"}${hiddenLabel}`,
        subtitle: [priceLabel, subtitle].filter(Boolean).join(" — ") || "No subtitle",
        media,
      };
    },
  },
});
