
import { defineType, defineField, defineArrayMember } from "sanity";

export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",

  groups: [
    { name: "hero", title: "Hero Section", default: true },
    { name: "featured", title: "Featured Content" },
    { name: "story", title: "Brand Story" },
    { name: "seo", title: "SEO" },
  ],

  fields: [
    // HERO SECTION
    defineField({
      name: "heroEyebrow",
      title: "Small Heading",
      type: "string",
      group: "hero",
    }),
    defineField({
      name: "heroTitle",
      title: "Main Heading",
      type: "string",
      group: "hero",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "heroSubtitle",
      title: "Subtitle",
      type: "text",
      rows: 3,
      group: "hero",
    }),
    defineField({
      name: "heroImage",
      title: "Desktop Hero Image",
      type: "image",
      group: "hero",
      description: "Optional. Leave empty to keep the default monochrome campaign photo.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
          description: "Short description of the photo for accessibility and SEO.",
        }),
      ],
    }),
    defineField({
      name: "heroMobileImage",
      title: "Mobile Hero Image",
      type: "image",
      group: "hero",
      description: "Optional vertical photo for phone screens. Falls back to the desktop hero image.",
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
      name: "heroButtonText",
      title: "Button Text",
      type: "string",
      group: "hero",
    }),
    defineField({
      name: "heroButtonLink",
      title: "Button Link",
      type: "string",
      group: "hero",
    }),

    // FEATURED CONTENT
    defineField({
      name: "featuredHeading",
      title: "Featured Section Heading",
      type: "string",
      group: "featured",
    }),
    defineField({
      name: "featuredSubtitle",
      title: "Featured Section Subtitle",
      type: "string",
      group: "featured",
    }),
    defineField({
      name: "featuredProducts",
      title: "Featured Products",
      type: "array",
      group: "featured",
      description: "Pick up to 4 products to highlight on the homepage. Leave empty to automatically show featured items.",
      validation: (Rule) => Rule.max(8).unique(),
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "product" }],
        }),
      ],
    }),
    defineField({
      name: "featuredCollectionHeading",
      title: "Editorial Campaign Heading",
      type: "string",
      group: "featured",
      description: "Heading for the dark editorial campaign section on the homepage.",
    }),
    defineField({
      name: "featuredCollectionImage",
      title: "Editorial Campaign Image",
      type: "image",
      group: "featured",
      description: "Optional. Leave empty to keep the default outerwear campaign image.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
        }),
      ],
    }),

    // BRAND STORY
    defineField({
      name: "storyEyebrow",
      title: "Story Small Heading",
      type: "string",
      group: "story",
    }),
    defineField({
      name: "storyHeading",
      title: "Brand Story Heading",
      type: "string",
      group: "story",
    }),
    defineField({
      name: "storyDescription",
      title: "Brand Story Description",
      type: "text",
      rows: 5,
      group: "story",
    }),
    defineField({
      name: "storyImage",
      title: "Brand Story Image",
      type: "image",
      group: "story",
      description: "Optional. Leave empty to keep the default studio portrait.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
        }),
      ],
    }),

    // SEO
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

  preview: {
    prepare() {
      return {
        title: "Homepage Content",
        subtitle: "Manage your website homepage",
      };
    },
  },
});
