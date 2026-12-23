import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function load(path) {
  const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)(requireModule, mod, mod.exports);
  return mod.exports;
}
function requireModule(name) {
  if (name === "zod") return zod;
  throw new Error("Unexpected dependency: " + name);
}
import * as zod from "zod";
const communications = load("src/lib/communications.ts");
const progress = load("src/lib/order-progress.ts");

test("contact validation trims valid enquiries and rejects incomplete ones", () => {
  const result = communications.contactEnquirySchema.safeParse({
    name: "  Taylor  ", email: " taylor@example.com ", subject: "Product Enquiry",
    message: " Please share sizing information. ",
  });
  assert.equal(result.success, true);
  assert.equal(result.data.name, "Taylor");
  assert.match(communications.contactEmailText(result.data), /Please share sizing information/);
  assert.equal(communications.contactEnquirySchema.safeParse({
    name: "", email: "invalid", subject: "Product Enquiry", message: "Hi",
  }).success, false);
});

test("fulfilment messages use only supplied shipping details", () => {
  const base = { customerName: "Taylor", orderNumber: "N-1" };
  const shipped = communications.fulfilmentEmail({ ...base, status: "shipped", carrier: "Carrier", tracking: "123" });
  assert.match(shipped.text, /Carrier: Carrier/);
  assert.match(shipped.text, /Tracking: 123/);
  const delivered = communications.fulfilmentEmail({ ...base, status: "delivered", tracking: "123" });
  assert.doesNotMatch(delivered.text, /Tracking/);
});

test("order confirmation includes the recorded order and formatted currency", () => {
  const message = communications.orderConfirmationEmail({
    customerName: "Taylor", orderNumber: "N-1", totalAmount: 1234.50, currency: "INR",
  });
  assert.match(message.subject, /N-1/);
  assert.match(message.text, /₹1,234.5/);
});

test("status messages use fulfilment wording for shipped and delivered orders", () => {
  const base = { customerName: "Taylor", orderNumber: "N-1" };
  assert.match(communications.orderStatusEmail({ ...base, status: "shipped" }).text, /has shipped/);
  assert.match(communications.orderStatusEmail({ ...base, status: "delivered" }).text, /has been delivered/);
  assert.match(communications.orderStatusEmail({ ...base, status: "payment_pending" }).text, /payment pending/);
});

test("order progress distinguishes current, cancelled and unknown statuses", () => {
  const result = progress.getOrderProgress("shipped");
  assert.equal(result.kind, "progress");
  assert.equal(result.stages.find(s => s.key === "shipped").state, "current");
  assert.equal(result.stages.find(s => s.key === "delivered").state, "upcoming");
  assert.equal(progress.getOrderProgress("cancelled").kind, "cancelled");
  assert.equal(progress.getOrderProgress("unknown").kind, "unknown");
});
