"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, UserRound } from "lucide-react";
import type { CustomersResult } from "@/lib/admin-customers";

const field = "min-h-11 w-full border border-beige bg-ivory-light px-3 text-sm text-charcoal focus:border-charcoal focus:outline-none";
function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return currency + " " + amount.toFixed(2);
  }
}

export function AdminCustomers({ result }: { result: CustomersResult }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [orders, setOrders] = useState("all");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const retry = <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}
    className="mt-4 border border-charcoal/30 px-4 py-2 text-xs font-semibold hover:border-charcoal">
    {pending ? "Loading…" : "Try again"}
  </button>;
  const customers = result.status === "ready" ? result.customers.filter(customer => {
    const text = [customer.full_name, customer.email, customer.phone].filter(Boolean).join(" ").toLowerCase();
    return text.includes(query.trim().toLowerCase()) &&
      (role === "all" || customer.role === role) &&
      (orders === "all" || (customer.stats !== null && (orders === "yes" ? customer.stats.orderCount > 0 : customer.stats.orderCount === 0)));
  }) : [];

  return <>
    <header className="border-b border-beige pb-7">
      <p className="text-[10px] font-semibold uppercase tracking-[0.23em] text-muted">Studio / Customers</p>
      <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">Customers</h1>
      <p className="mt-3 max-w-xl text-sm text-muted">Browse existing account profiles and linked order activity. This directory is read only.</p>
    </header>
    {result.status !== "ready" ? <section role="alert" className="mt-7 border border-beige bg-ivory-light p-6">
      <h2 className="font-display text-xl font-bold uppercase">{result.status === "restricted" ? "Admin access required" : "Directory unavailable"}</h2>
      <p className="mt-2 text-sm text-muted">{result.status === "restricted" ? "Sign in with an existing admin account to view profiles." : "Customer profiles could not be loaded."}</p>
      {result.status === "restricted" ? <Link href="/login" className="mt-4 inline-block text-sm underline">Go to login</Link> : retry}
    </section> : <>
      <div className="my-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_1fr_1fr]">
        <label className="relative block">
          <span className="sr-only">Search customers</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
          <input className={field + " pl-10"} placeholder="Search name, email or phone" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <label><span className="sr-only">Account role</span>
          <select className={field} value={role} onChange={e => setRole(e.target.value)}>
            <option value="all">All roles</option><option value="customer">Customer</option><option value="admin">Admin</option>
          </select>
        </label>
        <label><span className="sr-only">Order activity</span>
          <select className={field} value={orders} disabled={!result.statsAvailable} onChange={e => setOrders(e.target.value)}>
            <option value="all">All activity</option><option value="yes">Has orders</option><option value="no">No orders</option>
          </select>
        </label>
      </div>
      {!result.statsAvailable && <div role="alert" className="mb-5 border border-beige bg-ivory-light p-4 text-sm text-muted">
        Order activity could not be loaded. {retry}
      </div>}
      <p aria-live="polite" className="mb-3 text-xs text-muted">{customers.length} of {result.customers.length} profiles</p>
      {!customers.length ? <section className="border border-beige bg-ivory-light p-6">
        <h2 className="font-display text-xl font-bold uppercase">{result.customers.length ? "No matching profiles" : "No profiles available"}</h2>
        <p className="mt-2 text-sm text-muted">{result.customers.length ? "Try another search or filter." : "No customer profiles are available to display."}</p>
        {result.customers.length > 0 && <button type="button" onClick={() => { setQuery(""); setRole("all"); setOrders("all"); }}
          className="mt-4 text-sm font-semibold underline">Clear filters</button>}
      </section> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {customers.map(customer => <article key={customer.id} className="min-w-0 border border-beige bg-ivory-light p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex h-10 w-10 items-center justify-center bg-stone"><UserRound aria-hidden="true" className="h-5 w-5 text-muted" /></div>
            <span className="bg-stone px-2 py-1 text-[10px] font-semibold uppercase tracking-wider">{customer.role}</span>
          </div>
          <h2 className="mt-4 break-words font-display text-lg font-semibold">{customer.full_name || "Name unavailable"}</h2>
          <p className="mt-1 break-all text-sm text-muted">{customer.email}</p>
          <p className="mt-1 break-words text-sm text-muted">{customer.phone || "Phone unavailable"}</p>
          <dl className="mt-4 space-y-2 border-t border-beige pt-3 text-xs text-muted">
            <div className="flex justify-between gap-3"><dt>Linked orders</dt><dd>{customer.stats?.orderCount ?? "Unavailable"}</dd></div>
            <div className="flex justify-between gap-3"><dt>Paid order totals</dt><dd className="text-right">
              {customer.stats === null ? "Unavailable" : customer.stats.spending.length
                ? customer.stats.spending.map(s => <p key={s.currency}>{money(s.amount, s.currency)}</p>) : "No paid orders"}
            </dd></div>
          </dl>
        </article>)}
      </div>}
    </>}
  </>;
}
