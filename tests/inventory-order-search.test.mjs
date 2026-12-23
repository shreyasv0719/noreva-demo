import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function load(path) {
  const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("module", "exports", js)(mod, mod.exports);
  return mod.exports;
}

const { productStockState } = load("src/lib/product-stock.ts");
const { filterOrderSummaries } = load("src/lib/order-search.ts");

test("stock is product-level and distinguishes unknown, low and exhausted quantities", () => {
  assert.equal(productStockState(undefined).status, "unknown");
  assert.equal(productStockState(-1).status, "unknown");
  assert.equal(productStockState(0).status, "out");
  assert.equal(productStockState(5).status, "low");
  assert.equal(productStockState(6).status, "available");
  assert.equal(productStockState(4, 4).remaining, 0);
  assert.equal(productStockState(4, 8).remaining, 0);
  assert.equal(productStockState(4, 1.5).status, "unknown");
});

test("order search combines status and case-insensitive terms", () => {
  const orders = [
    { order_number: "N-101", customer_name: "Asha Rao", order_status: "shipped", payment_status: "paid" },
    { order_number: "N-102", customer_name: "Dev Shah", order_status: "processing", payment_status: "paid" },
  ];
  assert.deepEqual(filterOrderSummaries(orders, "shipped", "asha paid"), [orders[0]]);
  assert.deepEqual(filterOrderSummaries(orders, "all", "N-102"), [orders[1]]);
  assert.deepEqual(filterOrderSummaries(orders, "delivered", ""), []);
});
