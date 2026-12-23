"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ImageIcon, Plus, X } from "lucide-react";
import type { AdminCatalogProduct, AdminCategory } from "@/lib/admin-catalog";
import { imageListError, makeProductForm, parseDetails, parseSizes, productSlug, validateProductForm, type FormErrors, type ProductForm } from "@/lib/admin-product-form";
import { isProductImageSource } from "@/lib/product-display";
import { formatPrice } from "@/lib/products";
import { LocalImagePreview } from "./LocalImagePreview";

const input = "min-h-11 w-full border border-beige bg-ivory-light px-3 py-2 text-sm text-charcoal";
const secondary = "inline-flex min-h-10 items-center justify-center gap-2 border border-charcoal/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-charcoal disabled:opacity-40";
const primary = "inline-flex min-h-10 items-center justify-center bg-charcoal px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ivory";
const panel = "border border-beige bg-ivory-light p-5 sm:p-7";

function ImagePreview({ url, index }: { url: string; index: number }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  return <div className="relative flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden bg-stone">
    {isProductImageSource(url) && state !== "error" ? <>
      <Image key={attempt} src={url} alt={`Product image ${index + 1} preview`} fill unoptimized sizes="80px"
        className="object-cover" onLoad={() => setState("ready")} onError={() => setState("error")} />
      {state === "loading" && <span role="status" className="relative text-[10px] text-muted">Loading…</span>}
    </> : <span className="flex flex-col items-center gap-1 text-center text-[10px] text-muted">
      <ImageIcon className="h-4 w-4" aria-hidden="true" />{state === "error" ? "Image unavailable" : "No preview"}
      {state === "error" && <button type="button" className="font-semibold underline" onClick={() => { setAttempt(n => n + 1); setState("loading"); }}>Retry</button>}
    </span>}
  </div>;
}

function FieldError({ error, id }: { error?: string; id: string }) {
  return error ? <p id={id} role="alert" className="mt-1 text-xs text-terracotta">{error}</p> : null;
}

export function AdminProductForm({ product, categories, otherSlugs, onCancel }: {
  product?: AdminCatalogProduct;
  categories: AdminCategory[];
  otherSlugs: string[];
  onCancel: () => void;
}) {
  const [initial] = useState(() => makeProductForm(product));
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const [review, setReview] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [imagesTouched, setImagesTouched] = useState(false);
  const [pending, startTransition] = useTransition();
  const [previewedUrls, setPreviewedUrls] = useState(() => new Set(product?.images ?? []));

  function update<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: undefined }));
  }

  function textField(key: "name" | "slug" | "subtitle" | "description" | "price" | "originalPrice" | "sizes" | "fabric" | "fit" | "stock" | "details" | "popularity", label: string, options?: { multiline?: boolean; hint?: string; numeric?: "decimal" | "numeric" }) {
    const props = {
      id: `product-${key}`, value: form[key], className: input,
      "aria-invalid": Boolean(errors[key]),
      "aria-describedby": errors[key] ? `error-${key}` : options?.hint ? `hint-${key}` : undefined,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        update(key, value);
        if (key === "name" && !slugEdited) update("slug", productSlug(value));
        if (key === "slug") setSlugEdited(true);
      },
    };
    return <div key={key}>
      <label htmlFor={props.id} className="mb-1.5 block text-xs font-semibold">{label}</label>
      {options?.multiline ? <textarea {...props} rows={4} /> : <input {...props} inputMode={options?.numeric} />}
      {options?.hint && <p id={`hint-${key}`} className="mt-1 text-xs text-muted">{options.hint}</p>}
      <FieldError id={`error-${key}`} error={errors[key]} />
    </div>;
  }

  function moveImage(index: number, delta: number) {
    const images = [...form.images];
    [images[index], images[index + delta]] = [images[index + delta], images[index]];
    update("images", images);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validateProductForm(form, categories.map(c => c.id), otherSlugs);
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      event.currentTarget.querySelector<HTMLElement>(`#product-${first}`)?.focus();
      return;
    }
    startTransition(() => setReview(true));
  }

  function requestCancel() {
    if (JSON.stringify(form) === JSON.stringify(initial)) onCancel();
    else setConfirmDiscard(true);
  }

  if (confirmDiscard) return <section className={panel} role="alert">
    <h2 className="font-display text-xl font-bold uppercase">Discard this preview?</h2>
    <p className="mt-2 text-sm text-muted">Your local changes will be lost. The catalogue will remain unchanged.</p>
    <div className="mt-5 flex flex-wrap gap-3">
      <button type="button" className={primary} onClick={onCancel}>Discard preview</button>
      <button type="button" className={secondary} onClick={() => { setConfirmDiscard(false); setReview(false); }}>Keep editing</button>
    </div>
  </section>;

  const categoryName = categories.find(c => c.id === form.categoryId)?.name ?? "Uncategorized";
  if (review) return <section className="space-y-5">
    <div role="status" className="border border-beige bg-stone p-4 text-sm">
      Preview ready. No changes have been saved.
    </div>
    <div className={panel}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">Product preview</p>
      <h2 className="mt-2 font-display text-3xl font-bold">{form.name}</h2>
      <p className="mt-1 text-sm text-muted">{form.subtitle}</p>
      <p className="mt-4 whitespace-pre-wrap text-sm">{form.description}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {form.images.filter(v => v.trim()).map((url, i) => <ImagePreview key={`${i}-${url}`} url={url.trim()} index={i} />)}
      </div>
      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        {[
          ["Slug", form.slug], ["Category", categoryName], ["Price", formatPrice(Number(form.price))],
          ["Original price", form.originalPrice ? formatPrice(Number(form.originalPrice)) : "None"],
          ["Sizes", parseSizes(form.sizes).join(", ")], ["Colours", form.colors.map(c => `${c.name} (${c.hex})`).join(", ")],
          ["Fabric", form.fabric || "Not specified"], ["Fit", form.fit || "Not specified"],
          ["Construction details", parseDetails(form.details).join(" · ") || "Not specified"],
          ["Popularity", form.popularity],
          ["Stock", form.stock], ["Labels", [form.active && "Active", form.featured && "Featured", form.isNew && "New arrival", form.isBestseller && "Bestseller"].filter(Boolean).join(", ") || "None"],
        ].map(([label, value]) => <div key={label} className="border-t border-beige pt-2">
          <dt className="text-xs text-muted">{label}</dt><dd className="mt-1 break-words">{value}</dd>
        </div>)}
      </dl>
    </div>
    <div className="flex flex-wrap gap-3">
      <button type="button" className={primary} onClick={() => setReview(false)}>Back to form</button>
      <button type="button" className={secondary} onClick={requestCancel}>Close preview</button>
    </div>
  </section>;

  return <form onSubmit={submit} noValidate className="space-y-5">
    {Object.values(errors).some(Boolean) && <p role="alert" className="border border-terracotta bg-ivory-light p-4 text-sm text-terracotta">
      Please review the highlighted fields.
    </p>}
    <section className={panel}>
      <h2 className="mb-5 font-display text-xl font-bold uppercase">Product details</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {textField("name", "Name")}
        {textField("slug", "Slug", { hint: "Lowercase letters, numbers and hyphens." })}
        {textField("subtitle", "Subtitle")}
        <div>
          <label htmlFor="product-categoryId" className="mb-1.5 block text-xs font-semibold">Category</label>
          <select id="product-categoryId" className={input} value={form.categoryId} aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={errors.categoryId ? "error-categoryId" : undefined} onChange={e => update("categoryId", e.target.value)}>
            <option value="">Uncategorized</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <FieldError id="error-categoryId" error={errors.categoryId} />
        </div>
        <div className="sm:col-span-2">{textField("description", "Description", { multiline: true })}</div>
        {textField("fabric", "Fabric")}
        {textField("fit", "Fit")}
        <div className="sm:col-span-2">{textField("details", "Construction details", { multiline: true, hint: "Optional. Enter one detail per line." })}</div>
        {textField("popularity", "Popularity ranking", { numeric: "numeric", hint: "Whole number used for catalogue sorting." })}
      </div>
      {product && <p className="mt-4 break-words text-xs text-muted">
        Product ID {product.id} · Created {product.createdAt || "Unavailable"} · Updated {product.updatedAt || "Unavailable"}
      </p>}
    </section>
    <section className={panel}>
      <h2 className="mb-5 font-display text-xl font-bold uppercase">Pricing & inventory</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {textField("price", "Price (INR)", { numeric: "decimal" })}
        {textField("originalPrice", "Original price (INR, optional)", { numeric: "decimal" })}
        {textField("stock", "Stock quantity", { numeric: "numeric" })}
        {textField("sizes", "Sizes", { hint: "Separate sizes with commas." })}
      </div>
      {/^\d{1,8}(?:\.\d{1,2})?$/.test(form.price.trim()) && <p className="mt-3 text-xs text-muted">
        Display price {formatPrice(Number(form.price))}
      </p>}
      <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Size shortcuts">
        {["XS", "S", "M", "L", "XL", "XXL", "One Size"].map(size => {
          const selected = parseSizes(form.sizes);
          const exists = selected.some(s => s.toLowerCase() === size.toLowerCase());
          return <button key={size} type="button" aria-pressed={exists} className={secondary + (exists ? " bg-charcoal text-ivory" : "")}
            onClick={() => update("sizes", (exists ? selected.filter(s => s.toLowerCase() !== size.toLowerCase()) : [...selected, size]).join(", "))}>{size}</button>;
        })}
      </div>
      {parseSizes(form.sizes).length > 0 && <div className="mt-3 flex flex-wrap gap-2">
        {parseSizes(form.sizes).map((size, index) => <button key={index} type="button" className="inline-flex items-center gap-1 bg-stone px-2 py-1 text-xs"
          aria-label={`Remove size ${size}`} onClick={() => update("sizes", parseSizes(form.sizes).filter((_, i) => i !== index).join(", "))}>
          {size} <X className="h-3 w-3" /></button>)}
      </div>}
      <fieldset id="product-colors" tabIndex={-1} className="mt-5">
        <legend className="mb-2 text-xs font-semibold">Colours</legend>
        <div className="space-y-2">{form.colors.map((color, index) => <div key={index} className="flex flex-wrap gap-2">
          <input type="color" aria-label={`Choose colour ${index + 1}`} className="h-11 w-11 border border-beige bg-ivory-light p-1"
            value={/^#[0-9a-f]{6}$/i.test(color.hex) ? color.hex : "#000000"}
            onChange={e => update("colors", form.colors.map((c, i) => i === index ? { ...c, hex: e.target.value } : c))} />
          <input aria-label={`Colour ${index + 1} name`} className={input + " flex-1"} placeholder="Colour name" value={color.name}
            onChange={e => update("colors", form.colors.map((c, i) => i === index ? { ...c, name: e.target.value } : c))} />
          <input aria-label={`Colour ${index + 1} hex`} className={input + " max-w-28"} placeholder="#000000" value={color.hex}
            onChange={e => update("colors", form.colors.map((c, i) => i === index ? { ...c, hex: e.target.value } : c))} />
          <button type="button" className={secondary} aria-label={`Remove colour ${index + 1}`}
            onClick={() => update("colors", form.colors.filter((_, i) => i !== index))}><X className="h-4 w-4" /></button>
        </div>)}</div>
        <FieldError id="error-colors" error={errors.colors} />
        <button type="button" className={secondary + " mt-3"} onClick={() => update("colors", [...form.colors, { name: "", hex: "" }])}>
          <Plus className="h-4 w-4" /> Add colour
        </button>
      </fieldset>
    </section>
    <section className={panel}>
      <h2 className="font-display text-xl font-bold uppercase">Images</h2>
      <p className="mb-4 mt-1 text-xs text-muted">Enter image URLs or local paths and leave the field to preview. The first image is the cover.</p>
      <div id="product-images" tabIndex={-1} className="space-y-3">{form.images.map((url, index) =>
        <div key={index} className="flex flex-wrap items-center gap-3 border-t border-beige pt-3">
          <ImagePreview key={url.trim()} url={previewedUrls.has(url.trim()) ? url.trim() : ""} index={index} />
          <div className="min-w-0 flex-1">
            <label htmlFor={`image-${index}`} className="mb-1 block text-xs font-semibold">Image {index + 1}{index === 0 ? " · Cover" : ""}</label>
            <input id={`image-${index}`} className={input} value={url} placeholder="/images/… or https://…"
              onChange={e => update("images", form.images.map((v, i) => i === index ? e.target.value : v))}
              onBlur={e => {
                setImagesTouched(true);
                const source = e.target.value.trim();
                if (isProductImageSource(source)) setPreviewedUrls(previous => new Set(previous).add(source));
              }} />
          </div>
          <div className="flex gap-1">
            <button type="button" className={secondary} aria-label={`Move image ${index + 1} up`} disabled={index === 0} onClick={() => moveImage(index, -1)}><ArrowUp className="h-4 w-4" /></button>
            <button type="button" className={secondary} aria-label={`Move image ${index + 1} down`} disabled={index === form.images.length - 1} onClick={() => moveImage(index, 1)}><ArrowDown className="h-4 w-4" /></button>
            <button type="button" className={secondary} aria-label={`Remove image ${index + 1}`} onClick={() => update("images", form.images.filter((_, i) => i !== index))}><X className="h-4 w-4" /></button>
          </div>
        </div>)}</div>
      <FieldError id="error-images" error={errors.images ?? (imagesTouched ? imageListError(form.images) : undefined)} />
      <button type="button" className={secondary + " mt-4"} onClick={() => update("images", [...form.images, ""])}><Plus className="h-4 w-4" /> Add image</button>
      <LocalImagePreview />
    </section>
    <fieldset className={panel}>
      <legend className="font-display text-xl font-bold uppercase">Catalogue visibility</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {([["active", "Active"], ["featured", "Featured"], ["isNew", "New arrival"], ["isBestseller", "Bestseller"]] as const).map(([key, label]) =>
          <label key={key} className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form[key]}
            onChange={e => update(key, e.target.checked)} />{label}</label>)}
      </div>
    </fieldset>
    <div className="flex flex-wrap gap-3">
      <button type="submit" disabled={pending} className={primary}>{pending ? "Preparing preview…" : "Review preview"}</button>
      <button type="button" className={secondary} onClick={requestCancel}>Cancel</button>
    </div>
    <p className="text-xs text-muted">Preview only. Changes stay in this form and are discarded when you close it.</p>
  </form>;
}
