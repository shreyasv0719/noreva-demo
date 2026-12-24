"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ProductImage } from "./ProductImage";
import { resolveCartDisplay } from "@/lib/product-display";
import { ArrowLeft, ArrowRight, CreditCard, PackageCheck, ShoppingBag, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice, type Product } from "@/lib/products";
import { availabilityMessages, evaluateCartAvailability, getBagTotals } from "@/lib/storefront-state";
import { CatalogAvailabilityNotice } from "./CatalogAvailabilityNotice";
import { emptyCheckoutFields, validateCheckout, type CheckoutFields, type CheckoutErrors } from "@/lib/checkout-preview-validation";

type Field = { key: keyof CheckoutFields; label: string; placeholder: string; type?: string };
const contactFields: Field[] = [
  { key: "name", label: "Full name", placeholder: "Your full name" },
  { key: "email", label: "Email address", placeholder: "Your email address", type: "email" },
  { key: "phone", label: "Phone number", placeholder: "Your phone number", type: "tel" },
];
const addressFields: Field[] = [
  { key: "address", label: "Address line 1", placeholder: "Street address" },
  { key: "address2", label: "Address line 2 (optional)", placeholder: "Apartment, suite or unit" },
  { key: "city", label: "City", placeholder: "City" },
  { key: "state", label: "State", placeholder: "State" },
  { key: "postal", label: "Postal code", placeholder: "Postal code" },
  { key: "country", label: "Country", placeholder: "Country" },
];
const panel = "border border-beige bg-ivory-light p-5 sm:p-8";
const primary = "inline-flex items-center justify-center gap-2 bg-charcoal px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.17em] text-ivory transition-opacity hover:opacity-85 disabled:opacity-50";
const secondary = "inline-flex items-center justify-center gap-2 border border-charcoal/30 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] hover:border-charcoal";

function PreviewFields({ fields, values, errors, onChange }: {
  fields: Field[]; values: CheckoutFields; errors: CheckoutErrors; onChange: (key: keyof CheckoutFields, value: string) => void;
}) {
  return <div className="mt-5 grid gap-4 sm:grid-cols-2">
    {fields.map((field, index) => {
      const id = "checkout-" + field.key;
      const error = errors[field.key];
      return <div key={id} className={index === 0 ? "sm:col-span-2" : ""}>
        <label htmlFor={id} className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal">{field.label}</label>
        <input id={id} type={field.type ?? "text"} value={values[field.key]} onChange={event => onChange(field.key, event.target.value)}
          required={field.key !== "address2"} placeholder={field.placeholder} aria-invalid={Boolean(error)}
          aria-describedby={error ? id + "-error" : undefined}
          className={`mt-2 w-full border bg-ivory px-4 py-3 text-sm text-charcoal placeholder:text-muted/70 focus:outline-charcoal ${error ? "border-terracotta" : "border-beige"}`} />
        {error && <p id={id + "-error"} className="mt-1.5 text-xs text-terracotta">{error}</p>}
      </div>;
    })}
  </div>;
}

export function CheckoutPreview({ products, source }: { products: Product[]; source: "supabase" | "local-fallback" }) {
  const { cart, isHydrated } = useStore();
  const [values, setValues] = useState<CheckoutFields>(emptyCheckoutFields);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  function updateField(key: keyof CheckoutFields, value: string) {
    setValues(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: undefined }));
  }
  function submitPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPreview) return;
    const nextErrors = validateCheckout(values);
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) {
      document.getElementById("checkout-" + first)?.focus();
      return;
    }
    setValues({ ...emptyCheckoutFields });
    setConfirmation(true);
  }
  const [confirmation, setConfirmation] = useState(false);
  const confirmationHeading = useRef<HTMLHeadingElement>(null);
  const availability = evaluateCartAvailability(cart, products, source);
  const lines = availability.lines;
  const totals = getBagTotals(lines.map(({ item, product }) => ({ price: product?.price ?? null, quantity: item.quantity })));
  const canPreview = isHydrated && availability.canCheckout && totals !== null;

  useEffect(() => {
    if (confirmation) confirmationHeading.current?.focus();
  }, [confirmation]);

  if (confirmation) return <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 lg:pt-40">
    <section className={panel + " text-center"}>
      <PackageCheck aria-hidden="true" className="mx-auto h-9 w-9 text-muted" strokeWidth={1.4} />
      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">NOREVA / Demo preview</p>
      <h1 ref={confirmationHeading} tabIndex={-1} className="mt-2 font-display text-3xl font-bold uppercase sm:text-5xl">Confirmation preview</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">This illustrates the confirmation screen. No order was created, no payment was taken and your bag is unchanged.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => setConfirmation(false)} className={secondary}>Back to review</button>
        <Link href="/cart" className={secondary}>View bag</Link>
        <Link href="/shop" className={primary}>Continue shopping <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
  </div>;

  return <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
    <nav aria-label="Checkout navigation" className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted">
      <Link href="/cart" className="inline-flex items-center gap-2 hover:text-charcoal"><ArrowLeft className="h-4 w-4" /> Back to bag</Link>
      <Link href="/shop" className="underline underline-offset-4 hover:text-charcoal">Continue shopping</Link>
    </nav>
    <header className="border-b border-beige pb-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">NOREVA / Checkout preview</p>
      <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">Checkout</h1>
      <p className="mt-3 max-w-xl text-sm text-muted">Review your selected pieces and explore the checkout layout.</p>
    </header>
    <p className="mt-6 border border-beige bg-stone/40 px-4 py-3 text-sm text-muted">
      Preview only. Details stay on this screen and are cleared after preview. No order or payment is created.
    </p>
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)] lg:gap-12">
      <form id="checkout-preview-form" noValidate autoComplete="off" onSubmit={submitPreview} className="space-y-6">
        <section className={panel}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">01 / Contact</p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase">Contact information</h2>
          <p className="mt-2 text-xs text-muted">Enter details to preview the confirmation screen.</p>
          <PreviewFields fields={contactFields} values={values} errors={errors} onChange={updateField} />
        </section>
        <section className={panel}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">02 / Delivery</p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase">Shipping address</h2>
          <p className="mt-2 text-xs text-muted">Enter details to preview the confirmation screen.</p>
          <PreviewFields fields={addressFields} values={values} errors={errors} onChange={updateField} />
        </section>
        <section className={panel}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">03 / Delivery &amp; payment</p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase">Shipping and payment</h2>
          <div className="mt-5 divide-y divide-beige border-y border-beige">
            <div className="flex gap-3 py-4">
              <Truck aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
              <div><h3 className="text-sm font-semibold">Estimated shipping</h3>
                <p className="mt-1 text-sm text-muted">{!isHydrated || !totals ? "Unavailable" : totals.shipping === 0 ? "Complimentary" : formatPrice(totals.shipping)}</p></div>
            </div>
            <div className="flex gap-3 py-4">
              <CreditCard aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
              <div><h3 className="text-sm font-semibold">Payment unavailable</h3>
                <p className="mt-1 text-sm text-muted">Payment methods are not connected in this preview. No payment details are requested.</p></div>
            </div>
          </div>
        </section>
      </form>
      <aside className={panel} aria-label="Order review">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Bag / Review</p>
        <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight">Order review</h2>
        <Link href="/cart" className="mt-2 inline-block text-xs font-semibold underline underline-offset-4">Edit bag</Link>
        {!isHydrated ? <p role="status" className="mt-5 text-sm text-muted">Loading your bag…</p> :
          lines.length === 0 ? <div className="mt-5 border border-dashed border-beige p-5 text-center">
            <ShoppingBag aria-hidden="true" className="mx-auto h-6 w-6 text-muted" />
            <p className="mt-2 text-sm text-muted">Your bag is empty.</p>
            <Link href="/shop" className="mt-3 inline-block text-sm font-semibold underline">Browse catalogue</Link>
          </div> : <div className="mt-5 divide-y divide-beige">
            {lines.map(({ item, product, issues }) => {
              const display = resolveCartDisplay(item, product, source);
              return <article key={item.key} className="flex gap-4 py-4 first:pt-0">
              <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-stone sm:w-20">
                <ProductImage src={display.image} alt="" sizes="80px" className="object-cover object-top" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words font-display text-base font-semibold">{display.name}</p>
                <p className="mt-1 text-xs text-muted">Size {display.size} · {display.color}</p>
                <p className="mt-1 text-xs text-muted">Quantity {item.quantity} · {display.price !== null ? formatPrice(display.price) + " each" : "Price unavailable"}</p>
                <p className="mt-2 text-sm font-semibold">{display.price !== null ? formatPrice(display.price * item.quantity) : "Unavailable"}</p>
                {display.catalogueState !== "current" && <p className="mt-2 text-xs font-semibold text-terracotta">
                  {display.catalogueState === "unavailable" ? "Product unavailable" : "Availability unverified"}
                </p>}
                {issues.length > 0 && <ul className="mt-2 space-y-1 text-xs text-terracotta">
                  {issues.map(issue => <li key={issue}>{availabilityMessages[issue]}</li>)}
                </ul>}
              </div>
            </article>})}
          </div>}
        <dl className="mt-5 space-y-3 border-t border-beige pt-5 text-sm">
          <div className="flex justify-between gap-3 text-muted"><dt>Subtotal</dt><dd>{!isHydrated || !totals ? "Unavailable" : formatPrice(totals.subtotal)}</dd></div>
          <div className="flex justify-between gap-3 text-muted"><dt>Estimated shipping</dt><dd>{!isHydrated || !totals ? "Unavailable" : totals.shipping === 0 ? "Complimentary" : formatPrice(totals.shipping)}</dd></div>
          <div className="flex items-baseline justify-between gap-3 border-t border-beige pt-4 text-charcoal">
            <dt className="text-xs font-semibold uppercase tracking-[0.18em]">Estimated total</dt>
            <dd className="font-display text-2xl font-bold">{!isHydrated || !totals ? "Unavailable" : formatPrice(totals.total)}</dd>
          </div>
        </dl>
        {source === "local-fallback" && <CatalogAvailabilityNotice />}
        {isHydrated && !totals && <p className="mt-4 text-xs text-muted">Some bag items are unavailable. Review your bag for details.</p>}
        {isHydrated && lines.length > 0 && !availability.canCheckout && (
          <p role="status" className="mt-4 text-xs text-muted">Checkout preview is unavailable until all items have verified availability. <Link href="/cart" className="underline">Review your bag</Link>.</p>
        )}
        <button type="submit" form="checkout-preview-form" disabled={!canPreview} className={primary + " mt-6 w-full"}>
          Preview confirmation <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>
        <p className="mt-3 text-xs text-muted">Demo screen only. This does not place an order.</p>
      </aside>
    </div>
  </div>;
}
