
import { defineType, defineField } from "sanity";

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",

  groups: [
    { name: "basic", title: "Basic Information", default: true },
    { name: "media", title: "Category Image" },
    { name: "display", title: "Display Settings" },
    { name: "seo", title: "SEO" },
  ],

  fields: [
    defineField({
      name: "title",
      title: "Category Name",
      type: "string",
      group: "basic",
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: "slug",
      title: "URL Slug",
      type: "slug",
      group: "basic",
      options: {
        source: "title",
        maxLength: 80,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "eyebrow",
      title: "Small Heading",
      type: "string",
      group: "basic",
      description: "Optional short label displayed above the category title.",
    }),
    defineField({
      name: "description",
      title: "Category Description",
      type: "text",
      rows: 4,
      group: "basic",
    }),
    defineField({
      name: "image",
      title: "Category Image",
      type: "image",
      group: "media",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "accent",
      title: "Accent Colour",
      type: "string",
      group: "display",
      description: "Optional hexadecimal colour, e.g. #C8BBAA.",
      validation: (Rule) =>
        Rule.regex(/^#([0-9A-Fa-f]{6})$/, {
          name: "hex colour",
        }),
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      group: "display",
      initialValue: 0,
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: "isActive",
      title: "Active",
      type: "boolean",
      group: "display",
      initialValue: true,
    }),
    defineField({
      name: "seoTitle",
      title: "SEO Title",
      type: "string",
      group: "seo",
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO Description",
      type: "text",
      rows: 3,
      group: "seo",
      validation: (Rule) => Rule.max(160),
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
      subtitle: "description",
      displayOrder: "displayOrder",
      isActive: "isActive",
      media: "image",
    },
    prepare({ title, subtitle, displayOrder, isActive, media }) {
      const hidden = isActive === false ? " [Hidden]" : "";
      const order = typeof displayOrder === "number" ? `#${displayOrder} ` : "";
      return {
        title: `${order}${title || "Untitled Category"}${hidden}`,
        subtitle: subtitle || "No description",
        media,
      };
    },
  },
});
