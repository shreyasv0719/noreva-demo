import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const js = ts.transpileModule(fs.readFileSync("src/lib/checkout-preview-validation.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const mod = { exports: {} };
new Function("module", "exports", js)(mod, mod.exports);
const { emptyCheckoutFields, validateCheckout } = mod.exports;
const valid = {
  ...emptyCheckoutFields, name: "Test Customer", email: "test@example.com", phone: "+91 9876543210",
  address: "12 Studio Road", city: "Mumbai", state: "Maharashtra", postal: "400001",
};

test("empty fields produce inline errors and valid details pass", () => {
  assert.deepEqual(validateCheckout(valid), {});
  const errors = validateCheckout(emptyCheckoutFields);
  for (const key of ["name", "email", "phone", "address", "city", "state", "postal"]) assert.ok(errors[key]);
  assert.equal(errors.address2, undefined);
});

test("reject invalid contact and Indian postal details", () => {
  const errors = validateCheckout({ ...valid, email: "invalid", phone: "abc1234567890", postal: "123" });
  assert.ok(errors.email);
  assert.ok(errors.phone);
  assert.ok(errors.postal);
  assert.deepEqual(validateCheckout({ ...valid, country: "United Kingdom", postal: "SW1A 1AA" }), {});
});
