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

const display = load("src/lib/product-display.ts");
const saved = { name: "Old name", image: "/old.jpg", price: 1, size: "M", color: "Black", colorHex: "#111111" };
const product = {
  name: "Current name", images: ["/current.jpg"], price: 1299,
  sizes: ["M", "L"], colors: [{ name: "Black", hex: "#222222" }],
};

test("current catalogue overrides stale saved display details", () => {
  assert.deepEqual(display.resolveCartDisplay(saved, product, "supabase"), {
    name: "Current name", image: "/current.jpg", price: 1299, size: "M",
    color: "Black", colorHex: "#222222", catalogueState: "current",
  });
  assert.equal(saved.name, "Old name");
});

test("missing images stay missing instead of using saved or unrelated images", () => {
  const result = display.resolveCartDisplay(saved, { ...product, images: ["", null] }, "supabase");
  assert.equal(result.image, null);
  assert.equal(display.isProductImageSource(""), false);
  assert.equal(display.isProductImageSource("/images/piece.jpg"), true);
  assert.equal(display.isProductImageSource("https://example.com/piece.jpg"), true);
});

test("deleted products retain saved display information and no current price", () => {
  const result = display.resolveCartDisplay(saved, null, "supabase");
  assert.equal(result.name, saved.name);
  assert.equal(result.image, saved.image);
  assert.equal(result.price, null);
  assert.equal(result.catalogueState, "unavailable");
});

test("catalogue failure marks display unverified", async () => {
  const catalogue = load("src/lib/catalog.ts", {
    "server-only": {},
    "./sanity-catalog": { fetchSanityProducts: async () => [] },
    "./sanity-categories": { fetchSanityCategories: async () => [] },
    "./sanity-lookbook": { fetchSanityLookbook: async () => [] },
    "./products": { PRODUCTS: [], CATEGORIES: [], LOOKBOOK_ENTRIES: [] },
    "./product-display": display,
    "./supabase/env": { isSupabaseConfigured: () => true },
    "./supabase/server": { createServerSupabase: async () => { throw new Error("offline"); } },
  });
  const result = await catalogue.fetchCatalogProducts();
  assert.equal(result.source, "local-fallback");
  assert.equal(display.resolveCartDisplay(saved, product, result.source).catalogueState, "unverified");
  assert.equal(display.resolveCartDisplay(saved, null, result.source).catalogueState, "unverified");
});

test("cart and checkout share the same resolved display for each snapshot", () => {
  for (const [current, source] of [[product, "supabase"], [null, "supabase"], [product, "local-fallback"]]) {
    const cart = display.resolveCartDisplay(saved, current, source);
    const checkout = display.resolveCartDisplay(saved, current, source);
    assert.deepEqual(cart, checkout);
  }
});
