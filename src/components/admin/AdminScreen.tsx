"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, ClipboardList, Package, PackageCheck, Users } from "lucide-react";
import { RecentOrders } from "./AdminOrders";
import type { DashboardResult } from "@/lib/admin-dashboard";
import type { OrderStatus } from "@/lib/admin-orders";

const statusLabels: Record<OrderStatus, string> = {
  payment_pending: "Payment pending", confirmed: "Confirmed", processing: "Processing",
  shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled",
};
const secondary = "inline-flex items-center justify-center gap-2 border border-charcoal/30 px-4 py-2.5 text-xs font-semibold transition-colors hover:border-charcoal";

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return currency + " " + amount.toFixed(2);
  }
}

export function AdminScreen({ result }: { result: DashboardResult }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const retry = <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())} className={secondary}>
    {pending ? "Loading…" : "Refresh"}
  </button>;
  const data = result.status === "ready" ? result.data : null;
  const metrics = data ? [
    { label: "Total products", value: data.products, icon: Package },
    { label: "Available products", value: data.availableProducts, icon: PackageCheck },
    { label: "Customer profiles", value: data.customers, icon: Users },
    { label: "Total orders", value: data.orders, icon: ClipboardList },
  ] : [];

  return <>
    <header className="flex flex-wrap items-end justify-between gap-5 border-b border-beige pb-7">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.23em] text-muted">Studio / Overview</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">Dashboard</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">An overview of the connected catalogue, customer profiles and orders.</p>
      </div>
      {retry}
    </header>
    {!data ? <section role="alert" className="mt-7 border border-beige bg-ivory-light p-6">
      <h2 className="font-display text-xl font-bold uppercase">{result.status === "restricted" ? "Admin access required" : "Dashboard unavailable"}</h2>
      <p className="mt-2 text-sm text-muted">{result.status === "restricted" ? "Sign in with an existing admin account to view metrics." : "Dashboard data could not be loaded. Refresh to try again."}</p>
      {result.status === "restricted" && <Link href="/login" className="mt-4 inline-block text-sm underline">Go to login</Link>}
    </section> : <>
      <div className="mt-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => <section key={label} className="border border-beige bg-ivory-light p-4 sm:p-6">
          <Icon className="h-5 w-5 text-muted" strokeWidth={1.5} />
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
          <p className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">{value ?? "Unavailable"}</p>
        </section>)}
      </div>
      <section className="mt-6 border border-beige bg-ivory-light p-6">
        <Banknote className="h-5 w-5 text-muted" strokeWidth={1.5} />
        <h2 className="mt-4 font-display text-xl font-bold uppercase">Paid order revenue</h2>
        <p className="mt-1 text-xs text-muted">Paid orders only. Refunded, pending and failed payments are excluded.</p>
        {data.revenue === null ? <p className="mt-3 text-sm text-muted">Revenue unavailable.</p> :
          data.revenue.length ? <div className="mt-3 flex flex-wrap gap-5">{data.revenue.map(r => <p key={r.currency} className="font-display text-2xl font-bold">{money(r.amount, r.currency)} <span className="text-xs text-muted">{r.currency}</span></p>)}</div> :
            <p className="mt-3 text-sm text-muted">No paid orders yet.</p>}
      </section>
      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-bold uppercase">Order status summary</h2>
        {data.statuses === null ? <p className="border border-beige bg-ivory-light p-6 text-sm text-muted">Order summary unavailable. Refresh to retry.</p> :
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">{data.statuses.map(s =>
            <div key={s.status} className="border border-beige bg-ivory-light p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{statusLabels[s.status] ?? s.status}</p>
              <p className="mt-2 font-display text-2xl font-bold">{s.count}</p>
            </div>)}</div>}
      </section>
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold uppercase">Recent orders</h2>
          <Link href="/admin/orders" className={secondary}>All orders <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <RecentOrders result={data.recent} />
      </section>
      {(data.products === null || data.availableProducts === null || data.customers === null || data.orders === null) &&
        <p role="alert" className="mt-6 text-sm text-muted">Some metrics could not be loaded. Refresh to retry.</p>}
    </>}
  </>;
}
