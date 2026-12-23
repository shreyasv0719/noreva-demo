import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import * as zod from "zod";

const js = ts.transpileModule(fs.readFileSync("src/lib/account-address-preview.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = { exports: {} };
new Function("require", "module", "exports", js)(name => {
  if (name === "zod") return zod;
  throw new Error("Unexpected dependency: " + name);
}, mod, mod.exports);
const api = mod.exports;
const valid = {
  full_name: "Asha Rao", phone: "+91 9876543210", address_line_1: "12 Studio Road",
  address_line_2: "", city: "Mumbai", state: "Maharashtra", postal_code: "400001",
  country: "India", is_default: false,
};

test("validates and trims address fields with specific errors", () => {
  assert.equal(api.validateAddress({ ...valid, full_name: " Asha Rao " }).value.full_name, "Asha Rao");
  const result = api.validateAddress({ ...api.emptyAddress(), phone: "abc", postal_code: "123" });
  assert.equal(result.value, null);
  for (const key of ["full_name", "phone", "address_line_1", "city", "state", "postal_code"]) {
    assert.ok(result.errors[key], key);
  }
  assert.ok(api.validateAddress({ ...valid, country: "United Kingdom", postal_code: "SW1A 1AA" }).value);
});

test("preview add, edit, default and remove leave original addresses unchanged", () => {
  const original = [{ ...valid, id: "one", is_default: true }];
  const added = api.upsertPreviewAddress(original, { ...valid, id: "two" });
  const selected = api.defaultPreviewAddress(added, "two");
  assert.equal(selected.filter(a => a.is_default).length, 1);
  assert.equal(selected[1].is_default, true);
  const edited = api.upsertPreviewAddress(selected, { ...selected[1], city: "Pune" });
  assert.equal(edited[1].city, "Pune");
  assert.equal(api.removePreviewAddress(edited, "two").length, 1);
  assert.equal(original.length, 1);
  assert.equal(original[0].is_default, true);
});

test("adding a default clears previous defaults and missing IDs do nothing", () => {
  const original = [{ ...valid, id: "one", is_default: true }];
  const added = api.upsertPreviewAddress(original, { ...valid, id: "two", is_default: true });
  assert.equal(added[0].is_default, false);
  assert.equal(added[1].is_default, true);
  assert.deepEqual(api.defaultPreviewAddress(added, "missing"), added);
  assert.equal(api.addressListSchema.parse([{ ...valid, id: "one", address_line_2: null }])[0].address_line_2, "");
});
