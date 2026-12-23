import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function load(path, dependencies = {}) {
  const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)(name => {
    if (Object.hasOwn(dependencies, name)) return dependencies[name];
    throw new Error("Unexpected dependency: " + name);
  }, mod, mod.exports);
  return mod.exports;
}

const display = load("src/lib/product-display.ts");
const form = load("src/lib/admin-product-form.ts", { "./product-display": display });
const product = {
  id: "product-id", name: "Sample coat", slug: "sample-coat", subtitle: "Coat",
  description: "Wool coat", price: 1200.50, originalPrice: 1500, categoryId: "category-id",
    images: ["/images/coat.jpg", "https://example.com/detail.jpg"], sizes: ["M", "L"],
  colors: [{ name: "Black", hex: "#141413" }], fabric: "Wool", fit: "Relaxed",
  stock: 5, active: true, featured: false, isNew: true, isBestseller: false,
  details: ["Wool lining", "Two pockets"], popularity: 12,
};

test("editing preserves fields and copies arrays", () => {
  const result = form.makeProductForm(product);
  assert.equal(result.price, "1200.5");
  assert.equal(result.categoryId, "category-id");
  assert.deepEqual(result.images, product.images);
  result.colors[0].name = "Changed";
  result.images.reverse();
  assert.equal(product.colors[0].name, "Black");
  assert.equal(product.images[0], "/images/coat.jpg");
  assert.deepEqual(form.validateProductForm(result, ["category-id"], []), {});
});

test("new form rejects incomplete values and duplicate slugs", () => {
  const empty = form.makeProductForm();
  const errors = form.validateProductForm(empty, [], []);
  for (const key of ["name", "slug", "description", "price", "stock", "sizes", "colors"]) {
    assert.ok(errors[key], key);
  }
  const valid = form.makeProductForm(product);
  assert.ok(form.validateProductForm(valid, ["category-id"], ["sample-coat"]).slug);
  assert.equal(form.productSlug("  Studio Coat / Black  "), "studio-coat-black");
});

test("optional category and system metadata follow the catalogue schema", () => {
  const value = form.makeProductForm(product);
  assert.deepEqual(form.parseDetails(value.details), product.details);
  assert.equal(value.popularity, "12");
  assert.equal(Object.hasOwn(value, "id"), false);
  value.categoryId = "";
  assert.deepEqual(form.validateProductForm(value, [], []), {});
  value.categoryId = "missing";
  assert.ok(form.validateProductForm(value, [], []).categoryId);
});

test("image lists reject duplicates, invalid URLs and empty gaps", () => {
  assert.ok(form.imageListError(["/a.jpg", "/a.jpg"]));
  assert.ok(form.imageListError(["", "/a.jpg"]));
  assert.ok(form.imageListError(["https://example.com/a", "not-a-url"]));
  assert.equal(form.imageListError([""]), undefined);
  assert.equal(form.imageListError(["/a.jpg", "https://example.com/b.jpg"]), undefined);
});

test("ranking and construction details are validated", () => {
  const value = form.makeProductForm(product);
  value.popularity = "2147483648";
  value.details = "Wool lining\nwool lining";
  const errors = form.validateProductForm(value, ["category-id"], []);
  assert.ok(errors.popularity);
  assert.ok(errors.details);
  value.popularity = "-2147483648";
  value.details = "";
  assert.deepEqual(form.validateProductForm(value, ["category-id"], []), {});
});

test("validates prices, inventory, image URLs and colour options", () => {
  const value = form.makeProductForm(product);
  Object.assign(value, { price: "-2", originalPrice: "1.234", stock: "1.5", images: ["ftp://example.com/a"],
    sizes: "M, m", colors: [{ name: "Black", hex: "bad" }] });
  const errors = form.validateProductForm(value, ["category-id"], []);
  for (const key of ["price", "originalPrice", "stock", "images", "sizes", "colors"]) assert.ok(errors[key], key);
  const lowerOriginal = { ...form.makeProductForm(product), originalPrice: "100" };
  assert.ok(form.validateProductForm(lowerOriginal, ["category-id"], []).originalPrice);
});
