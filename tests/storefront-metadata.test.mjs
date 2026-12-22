import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function load(path, dependencies = {}) {
  const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  new Function("require", "module", "exports", js)(name => {
    if (Object.hasOwn(dependencies, name)) return dependencies[name];
    throw new Error("Unexpected dependency: " + name);
  }, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

const config = load("src/lib/config.ts");
const display = load("src/lib/product-display.ts");
const { storefrontMetadata } = load("src/lib/storefront-metadata.ts", {
  "./config": config,
  "./product-display": display,
});

test("storefront metadata uses page-specific canonical and social URLs", () => {
  const metadata = storefrontMetadata({
    title: "Shop All", description: "NOREVA catalogue", path: "/shop",
    image: "/images/hero-campaign.jpg",
  });
  assert.equal(metadata.alternates.canonical, "/shop");
  assert.equal(metadata.openGraph.url, new URL("/shop", config.SITE_CONFIG.url).toString());
  assert.equal(metadata.openGraph.images[0].url, metadata.twitter.images[0]);
});

test("private shopping views can be excluded from indexing", () => {
  const metadata = storefrontMetadata({ title: "Shopping Bag", description: "Bag", path: "/cart", noIndex: true });
  assert.equal(metadata.robots.index, false);
  assert.equal(metadata.robots.follow, true);
});

test("missing social images use the existing brand campaign", () => {
  const metadata = storefrontMetadata({ title: "Shop All", description: "Catalogue", path: "/shop" });
  assert.equal(metadata.openGraph.images[0].url, new URL("/images/hero-campaign.jpg", config.SITE_CONFIG.url).toString());
});
