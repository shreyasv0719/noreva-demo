import { defineType, defineField, defineArrayMember } from "sanity";

export const lookbook = defineType({
  name: "lookbook",
  title: "Lookbook",
  type: "document",

  groups: [
    { name: "content", title: "Look Details", default: true },
    { name: "media", title: "Photo" },
    { name: "products", title: "Featured Pieces" },
    { name: "display", title: "Display Settings" },
  ],

  fields: [
    defineField({
      name: "lookNumber",
      title: "Look Label",
      type: "string",
      group: "content",
      description: "Short editorial label, e.g. LOOK 01.",
      validation: (Rule) => Rule.required().max(24),
    }),
    defineField({
      name: "title",
      title: "Look Title",
      type: "string",
      group: "content",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "text",
      rows: 3,
      group: "content",
      description: "Brief editorial note shown under the lookbook photo.",
      validation: (Rule) => Rule.max(240),
    }),
    defineField({
      name: "collection",
      title: "Collection",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "Streetwear", value: "streetwear" },
          { title: "Essentials", value: "essentials" },
          { title: "Outerwear", value: "outerwear" },
          { title: "Accessories", value: "accessories" },
        ],
      },
      initialValue: "outerwear",
    }),
    defineField({
      name: "image",
      title: "Editorial Photo",
      type: "image",
      group: "media",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
          description: "Describe the look for accessibility and search engines.",
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "featuredProducts",
      title: "Featured Products in This Look",
      type: "array",
      group: "products",
      description: "Choose products from your catalogue to link directly beneath this frame.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "product" }],
        }),
      ],
    }),
    defineField({
      name: "aspect",
      title: "Frame Layout",
      type: "string",
      group: "display",
      options: {
        list: [
          { title: "Portrait (4:5)", value: "portrait" },
          { title: "Tall Portrait (3:4)", value: "tall" },
          { title: "Wide Landscape (16:9)", value: "landscape" },
          { title: "Square (1:1)", value: "square" },
        ],
      },
      initialValue: "portrait",
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      group: "display",
      initialValue: 0,
      description: "Lower numbers appear first on the Lookbook page.",
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: "isActive",
      title: "Show on Website",
      type: "boolean",
      group: "display",
      initialValue: true,
    }),
  ],

  orderings: [
    {
      title: "Display Order",
      name: "displayOrderAsc",
      by: [{ field: "displayOrder", direction: "asc" }],
    },
  ],

  preview: {
    select: {
      title: "title",
      lookNumber: "lookNumber",
      collection: "collection",
      isActive: "isActive",
      media: "image",
    },
    prepare({ title, lookNumber, collection, isActive, media }) {
      const status = isActive === false ? " (Hidden)" : "";
      return {
        title: `${lookNumber ? `${lookNumber} — ` : ""}${title || "Untitled Look"}${status}`,
        subtitle: collection ? collection.toUpperCase() : "Lookbook",
        media,
      };
    },
  },
});
