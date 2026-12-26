"use client";

import { defineConfig } from "sanity";
import { structureTool, type StructureBuilder } from "sanity/structure";
import { schemaTypes } from "./sanity/schemas";

const SINGLETON_TYPES = new Set(["homepage"]);

const deskStructure = (S: StructureBuilder) =>
  S.list()
    .title("NOREVA Studio")
    .items([
      S.listItem()
        .title("Homepage")
        .id("homepage")
        .child(
          S.document()
            .schemaType("homepage")
            .documentId("homepage")
            .title("Homepage Content")
        ),
      S.divider(),
      S.documentTypeListItem("product").title("Products"),
      S.documentTypeListItem("category").title("Categories"),
      S.documentTypeListItem("lookbook").title("Lookbook"),
      ...S.documentTypeListItems().filter(
        (listItem) =>
          !SINGLETON_TYPES.has(listItem.getId() || "") &&
          !["product", "category", "lookbook"].includes(listItem.getId() || "")
      ),
    ]);

export default defineConfig({
  name: "default",
  title: "NOREVA CMS",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "f8sxyilx",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  basePath: "/studio",
  plugins: [structureTool({ structure: deskStructure })],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({ action }) =>
            ["publish", "discardChanges", "restore"].includes(action || "")
          )
        : input,
  },
});
