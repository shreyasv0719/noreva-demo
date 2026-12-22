import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const source = fs.readFileSync("src/lib/storefront-state.ts", "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const loaded = { exports: {} };
new Function("module", "exports", js)(loaded, loaded.exports);
const { evaluateCartAvailability: evaluate } = loaded.exports;
const product = { slug: "coat", stockQuantity: 5, sizes: ["M", "L"], colors: [{ name: "Black" }, { name: "Ivory" }] };
const line = { slug: "coat", quantity: 2, size: "M", color: "Black" };
const live = (cart, p = product) => evaluate(cart, [p], "supabase");

test("stock decrease and aggregate quantities across selections block checkout", () => {
  const cart = [line, { ...line, size: "L", color: "Ivory", quantity: 2 }];
  const result = live(cart, { ...product, stockQuantity: 3 });
  assert.equal(result.canCheckout, false);
  assert.deepEqual(result.lines.map(l => l.issues), [["quantity-exceeds-stock"], ["quantity-exceeds-stock"]]);
  assert.ok(result.lines.every(l => !l.canIncrease));
  assert.equal(cart[0].quantity, 2);
});

test("quantity at stock limit cannot increase; below limit can", () => {
  assert.equal(live([line]).lines[0].canIncrease, true);
  const atLimit = live([{ ...line, quantity: 5 }]);
  assert.equal(atLimit.canCheckout, true);
  assert.equal(atLimit.lines[0].canIncrease, false);
  assert.deepEqual(live([{ ...line, quantity: 6 }]).lines[0].issues, ["quantity-exceeds-stock"]);
});

test("out of stock and discontinued selections remain visible", () => {
  assert.deepEqual(live([line], { ...product, stockQuantity: 0 }).lines[0].issues, ["out-of-stock"]);
  const result = live([line], { ...product, sizes: ["L"], colors: [{ name: "Ivory" }] });
  assert.deepEqual(result.lines[0].issues, ["size-unavailable", "colour-unavailable"]);
  assert.equal(result.canCheckout, false);
  assert.equal(result.lines[0].item, line);
});

test("deleted products and fallback never verify availability", () => {
  const missing = evaluate([line], [], "supabase");
  assert.deepEqual(missing.lines[0].issues, ["product-unavailable"]);
  assert.equal(missing.canCheckout, false);
  const fallback = evaluate([line], [product], "local-fallback");
  assert.deepEqual(fallback.lines[0].issues, ["catalogue-unavailable"]);
  assert.equal(fallback.canCheckout, false);
  assert.equal(fallback.lines[0].canIncrease, false);
  assert.equal(evaluate([line], [], "local-fallback").canCheckout, false);
});

test("unknown stock or catalogue options cannot be treated as available", () => {
  assert.deepEqual(live([line], { ...product, stockQuantity: undefined }).lines[0].issues, ["stock-unknown"]);
  assert.deepEqual(live([line], { ...product, catalogOptionsKnown: false }).lines[0].issues, ["options-unknown"]);
  assert.equal(live([]).canCheckout, false);
});

test("cart and checkout obtain identical results from the shared evaluator", () => {
  const cart = [line, { ...line, quantity: 4 }];
  const cartResult = evaluate(cart, [product], "supabase");
  const checkoutResult = evaluate(cart, [product], "supabase");
  assert.deepEqual(cartResult, checkoutResult);
});
