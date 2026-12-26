import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

// Load the TypeScript helpers without emitting files into the workspace.
function loadTypeScript(path, dependencies = {}) {
  const source = fs.readFileSync(path, "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  const requireDependency = (name) => {
    if (Object.hasOwn(dependencies, name)) return dependencies[name];
    throw new Error("Unexpected dependency: " + name);
  };
  new Function("require", "module", "exports", js)(requireDependency, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

const state = loadTypeScript("src/lib/storefront-state.ts");
const products = loadTypeScript("src/lib/products.ts").PRODUCTS;

test("legacy wishlist IDs migrate to slugs and unknown entries survive", () => {
  const product = products[0];
  assert.deepEqual(state.migrateWishlist([product.id, product.slug, "unknown-id"], products),
    [product.slug, "unknown-id"]);
  assert.equal(state.matchesWishlistEntry("database-id", { id: "database-id", slug: product.slug }), true);
  assert.equal(state.matchesWishlistEntry(product.slug, { id: "database-id", slug: product.slug }), true);
});

test("cart resolves current catalogue prices by slug and preserves missing lines", () => {
  const cart = [
    { slug: "piece", quantity: 2, price: 1, productId: "old-id" },
    { slug: "missing", quantity: 1, price: 5 },
  ];
  const result = state.resolveCartProducts(cart, [{ id: "new-id", slug: "piece", price: 120 }]);
  assert.equal(result[0].product.price, 120);
  assert.equal(result[1].product, null);
  assert.equal(cart[0].price, 1);
  assert.equal(cart.length, 2);
});

test("shipping and totals use current prices and paise precision", () => {
  assert.deepEqual(state.getBagTotals([{ price: 249, quantity: 1 }]),
    { subtotal: 249, shipping: 18, total: 267 });
  assert.deepEqual(state.getBagTotals([{ price: 125, quantity: 2 }]),
    { subtotal: 250, shipping: 0, total: 250 });
  assert.deepEqual(state.getBagTotals([{ price: 10.15, quantity: 3 }]),
    { subtotal: 30.45, shipping: 18, total: 48.45 });
  assert.equal(state.getBagTotals([{ price: null, quantity: 1 }]), null);
  assert.deepEqual(state.getBagTotals([]), { subtotal: 0, shipping: 0, total: 0 });
});

test("sitemap URLs are unique and retain the first entry", () => {
  assert.deepEqual(state.uniqueSitemapEntries([{ url: "/a", n: 1 }, { url: "/a", n: 2 }, { url: "/b" }]),
    [{ url: "/a", n: 1 }, { url: "/b" }]);
});

test("catalogue maps explicit merchandising flags and stock, and falls back on failure", async () => {
  let mode = "live";
  const row = {
    id: "uuid", slug: "test-piece", name: "Test Piece", subtitle: "", description: "Example",
    price: "123.50", original_price: null, images: ["/images/prod-hoodie.jpg"],
    available_sizes: ["M"], available_colours: [{ name: "Black", hex: "#000000" }],
    fabric: "", fit: "", details: [], stock_quantity: 0, is_featured: true,
    is_new: false, is_bestseller: false, popularity: 99, created_at: "2026-01-01",
    categories: { slug: "streetwear", name: "Streetwear" },
  };
  const db = {
    from() {
      const query = {
        select() { return query; },
        eq() { return query; },
        order() { return Promise.resolve(mode === "error" ? { error: { message: "offline" } } : { data: [row], error: null }); },
        maybeSingle() { return Promise.resolve(mode === "error" ? { error: { message: "offline" } } : { data: null, error: null }); },
      };
      return query;
    },
  };
  const catalogue = loadTypeScript("src/lib/catalog.ts", {
    "server-only": {},
    "./sanity-catalog": { fetchSanityProducts: async () => [] },
    "./sanity-categories": { fetchSanityCategories: async () => [] },
    "./sanity-lookbook": { fetchSanityLookbook: async () => [] },
    "./products": { PRODUCTS: products, CATEGORIES: [], LOOKBOOK_ENTRIES: [] },
    "./product-display": loadTypeScript("src/lib/product-display.ts"),
    "./supabase/server": { createServerSupabase: async () => db },
    "./supabase/env": { isSupabaseConfigured: () => true },
  });
  const live = await catalogue.fetchCatalogProducts();
  assert.equal(live.source, "supabase");
  assert.equal(live.products[0].stockQuantity, 0);
  assert.equal(live.products[0].isFeatured, true);
  assert.equal(live.products[0].isNew, false);
  assert.equal(live.products[0].isBestseller, false);
  assert.equal(live.products[0].collections.includes("bestsellers"), false);
  mode = "error";
  const fallback = await catalogue.fetchCatalogProducts();
  assert.equal(fallback.source, "local-fallback");
  assert.equal(fallback.products.length, products.length);
  assert.equal(await catalogue.fetchProductBySlug("database-only"), null);
});
