"use client";

import { useState, useTransition } from "react";
import { ProductImage } from "@/components/ProductImage";
import { useRouter } from "next/navigation";
import { Package, Search } from "lucide-react";
import type { AdminCatalogProduct, AdminCatalogResult } from "@/lib/admin-catalog";
import { formatPrice } from "@/lib/products";
import { AdminProductForm } from "./AdminProductForm";
import { ArchiveProductPreview } from "./ArchiveProductPreview";

const field = "min-h-11 w-full border border-beige bg-ivory-light px-3 text-sm text-charcoal focus:border-charcoal focus:outline-none";

export function AdminProducts({ catalog }: { catalog: AdminCatalogResult }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [stock, setStock] = useState("all");
  const [editor, setEditor] = useState<{ product?: AdminCatalogProduct } | null>(null);
  const [archive, setArchive] = useState<AdminCatalogProduct | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const products = catalog.status === "ready" ? catalog.products : [];
  const categories = Array.from(new Map(products.map((p) => [p.categorySlug, p.category])).entries())
    .sort((a, b) => a[1].localeCompare(b[1]));
  const filtered = products.filter((p) =>
    (category === "all" || p.categorySlug === category) &&
    (stock === "all" || (stock === "in" ? p.stock > 0 : p.stock <= 0)) &&
    (p.name + " " + p.category).toLowerCase().includes(query.trim().toLowerCase())
  );
  function resetFilters() {
    setQuery("");
    setCategory("all");
    setStock("all");
  }

  if (editor && catalog.status === "ready" && catalog.categories) {
    return <>
      <header className="mb-6 border-b border-beige pb-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.23em] text-muted">Studio / Product preview</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">{editor.product ? "Edit product" : "Add product"}</h1>
        <p className="mt-3 text-sm text-muted">Preview only. Nothing will be saved to the catalogue.</p>
      </header>
      <AdminProductForm product={editor.product} categories={catalog.categories}
        otherSlugs={products.filter(p => p.id !== editor.product?.id).map(p => p.slug)}
        onCancel={() => setEditor(null)} />
    </>;
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-beige pb-7">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.23em] text-muted">Studio / Catalogue</p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">Products</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">Browse the connected catalogue and preview product changes locally.</p>
        </div>
        {catalog.status === "ready" && <button type="button" disabled={catalog.categories === null}
          onClick={() => setEditor({})} className="bg-charcoal px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ivory disabled:opacity-40">Add product preview</button>}
      </header>
      {catalog.status === "unavailable" ? (
        <section role="alert" className="mt-7 border border-beige bg-ivory-light p-6">
          <h2 className="font-display text-xl font-bold uppercase">Catalogue unavailable</h2>
          <p className="mt-2 text-sm text-muted">Products could not be loaded. Please try again.</p>
          <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}
            className="mt-4 bg-charcoal px-5 py-3 text-xs font-semibold uppercase tracking-widest text-ivory disabled:opacity-60">
            {pending ? "Loading…" : "Try again"}
          </button>
        </section>
      ) : (
        <>
          {archive && <ArchiveProductPreview key={archive.id} name={archive.name} onClose={() => setArchive(null)} />}
          {catalog.categories === null && <div role="status" className="mt-5 border border-beige bg-stone p-4 text-sm text-muted">
            Categories could not be loaded. Product previews are temporarily unavailable.
            <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}
              className="ml-2 font-semibold underline">{pending ? "Loading…" : "Retry"}</button>
          </div>}
          <div className="my-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_1fr_1fr]">
            <label className="relative block">
              <span className="sr-only">Search products</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
              <input className={field + " pl-10"} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" />
            </label>
            <label>
              <span className="sr-only">Filter by category</span>
              <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">All categories</option>
                {categories.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by stock</span>
              <select className={field} value={stock} onChange={(e) => setStock(e.target.value)}>
                <option value="all">All stock levels</option>
                <option value="in">In stock</option>
                <option value="out">Out of stock</option>
              </select>
            </label>
          </div>
          <p aria-live="polite" className="mb-3 text-xs text-muted">{filtered.length} of {products.length} products</p>
          {filtered.length === 0 ? (
            <section className="border border-beige bg-ivory-light p-6">
              <h2 className="font-display text-xl font-bold uppercase">{products.length ? "No matching products" : "No products yet"}</h2>
              <p className="mt-2 text-sm text-muted">{products.length ? "Try another search or filter." : "The connected catalogue has no products to display."}</p>
              {products.length > 0 && <button type="button" onClick={resetFilters} className="mt-4 text-sm font-semibold underline underline-offset-4">Clear filters</button>}
            </section>
          ) : (
            <div className="overflow-x-auto border border-beige bg-ivory-light">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-beige text-[10px] uppercase tracking-[0.15em] text-muted">
                  <tr>{["Product", "Category", "Price", "Stock", "Status", "Actions"].map((label) => <th scope="col" key={label} className="px-4 py-4 font-semibold">{label}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-beige">
                  {filtered.map((product) => (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden bg-stone">
                            {product.image ? <ProductImage src={product.image} alt="" sizes="44px" className="object-cover" /> : <Package aria-label="No product image" className="h-4 w-4 text-muted" />}
                          </div>
                          <span className="font-semibold">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted">{product.category}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium">{formatPrice(product.price)}</td>
                      <td className="px-4 py-3">{product.stock > 0 ? <><span>{product.stock}</span> <span className="text-xs text-muted">units</span></> : <span className="text-xs text-terracotta">Out of stock</span>}</td>
                      <td className="px-4 py-3"><span className="bg-stone px-2 py-1 text-[10px] font-semibold uppercase tracking-wider">{product.active ? "Active" : "Inactive"}</span></td>
                      <td className="px-4 py-3"><div className="flex flex-wrap gap-3"><button type="button" disabled={catalog.categories === null}
                        aria-label={"Preview editing " + product.name}
                        onClick={() => setEditor({ product })} className="text-xs font-semibold underline underline-offset-4 disabled:opacity-40">Edit preview</button>
                        <button type="button" aria-label={"Preview archiving " + product.name}
                          onClick={() => setArchive(product)} className="text-xs font-semibold underline underline-offset-4">Archive preview</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
