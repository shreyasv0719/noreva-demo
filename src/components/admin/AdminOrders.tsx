"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OrderProgress } from "@/components/OrderProgress";
import { filterOrderSummaries } from "@/lib/order-search";
import { OrderStatusPreview } from "./OrderStatusPreview";
import type { OrderSummary, OrderResult, OrdersResult, OrderStatus } from "@/lib/admin-orders";

const labels: Record<OrderStatus, string> = {
  payment_pending: "Pending", confirmed: "Confirmed", processing: "Processing",
  shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled",
};
const filters = ["all", "payment_pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
const button = "border border-charcoal/30 px-4 py-2.5 text-xs font-semibold hover:border-charcoal";
const date = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
function money(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(value));
  } catch {
    return currency + " " + Number(value).toFixed(2);
  }
}

function Heading({ title, description }: { title: string; description: string }) {
  return <header className="border-b border-beige pb-7">
    <p className="text-[10px] font-semibold uppercase tracking-[0.23em] text-muted">Fulfilment / Orders</p>
    <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">{title}</h1>
    <p className="mt-3 text-sm text-muted">{description}</p>
  </header>;
}

function Notice({ status }: { status: "restricted" | "unavailable" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <section role="alert" className="mt-7 border border-beige bg-ivory-light p-6">
    <h2 className="font-display text-xl font-bold uppercase">{status === "restricted" ? "Admin access required" : "Orders unavailable"}</h2>
    <p className="mt-2 text-sm text-muted">{status === "restricted" ? "Sign in with an existing admin account to view orders." : "Orders could not be loaded. Please try again."}</p>
    {status === "restricted" ? <Link href="/login" className="mt-4 inline-block underline text-sm">Go to login</Link> :
      <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())} className={button + " mt-4"}>{pending ? "Loading…" : "Try again"}</button>}
  </section>;
}

function Badge({ status }: { status: OrderStatus }) {
  return <span className="inline-block bg-stone px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]">{labels[status] ?? status}</span>;
}

function OrderTable({ orders }: { orders: OrderSummary[] }) {
  return <div className="overflow-x-auto border border-beige bg-ivory-light">
    <table className="w-full min-w-[620px] text-left text-sm">
      <thead className="border-b border-beige text-[10px] uppercase tracking-[0.15em] text-muted">
        <tr>{["Order", "Customer", "Date", "Status", "Total"].map((h) => <th scope="col" key={h} className="px-4 py-4 font-semibold">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-beige">{orders.map((order) => <tr key={order.id}>
        <td className="px-4 py-4"><Link href={"/admin/orders/" + order.id} className="font-semibold underline underline-offset-4">{order.order_number}</Link></td>
        <td className="px-4 py-4">{order.customer_name}</td>
        <td className="px-4 py-4 text-muted">{date(order.created_at)}</td>
        <td className="px-4 py-4"><Badge status={order.order_status} /><p className="mt-1 text-xs text-muted">Payment: {order.payment_status}</p></td>
        <td className="whitespace-nowrap px-4 py-4 font-medium">{money(order.total_amount, order.currency)}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export function AdminOrders({ result }: { result: OrdersResult }) {
  const [filter, setFilter] = useState<typeof filters[number]>("all");
  const [query, setQuery] = useState("");
  const orders = result.status === "ready" ? filterOrderSummaries(result.orders, filter, query) : [];
  return <>
    <Heading title="Orders" description="Browse orders by fulfilment status." />
    {result.status !== "ready" ? <Notice status={result.status} /> : <>
      <div role="group" aria-label="Filter orders" className="my-6 flex flex-wrap gap-2">
        {filters.map(s => <button type="button" key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}
          className={button + (filter === s ? " bg-charcoal text-ivory" : "")}>{s === "all" ? "All" : labels[s]}</button>)}
      </div>
      <label className="mb-4 block text-xs font-semibold">Search order number, customer or status
        <input type="search" value={query} onChange={event => setQuery(event.target.value)}
          className="mt-2 min-h-11 w-full max-w-md border border-beige bg-ivory-light px-3 text-sm" />
      </label>
      <p aria-live="polite" className="mb-3 text-xs text-muted">{orders.length} matching orders</p>
      {orders.length ? <OrderTable orders={orders} /> : <div className="border border-beige bg-ivory-light p-6 text-sm text-muted">
        No orders match this view. {(query || filter !== "all") && <button type="button" className="font-semibold underline"
          onClick={() => { setQuery(""); setFilter("all"); }}>Clear filters</button>}
      </div>}
    </>}
  </>;
}

export function AdminOrderDetail({ result }: { result: OrderResult }) {
  const back = <Link href="/admin/orders" className="mb-5 inline-flex items-center gap-2 text-xs text-muted"><ArrowLeft className="h-4 w-4" /> Orders</Link>;
  if (result.status === "restricted" || result.status === "unavailable") return <>{back}<Notice status={result.status} /></>;
  if (result.status === "not-found") return <>{back}<p className="text-sm text-muted">Order not found.</p></>;
  if (result.status !== "ready") return null;
  const { order, items } = result;
  const address = order.shipping_address && typeof order.shipping_address === "object" && !Array.isArray(order.shipping_address)
    ? order.shipping_address as Record<string, unknown> : {};
  const addressLines = ["address_line_1", "address_line_2", "city", "state", "postal_code", "country"]
    .map(key => address[key]).filter((v): v is string => typeof v === "string" && Boolean(v.trim()));
  return <>{back}<Heading title={order.order_number} description={date(order.created_at)} />
    <div className="mt-4"><Badge status={order.order_status} /><p className="mt-2 text-sm text-muted">Payment: {order.payment_status}</p></div>
    <OrderProgress status={order.order_status} />
    <OrderStatusPreview status={order.order_status} />
    <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
      <section className="border border-beige bg-ivory-light p-6">
        <h2 className="font-display text-xl font-bold uppercase">Order items</h2>
        {items.length ? <div className="mt-4 divide-y divide-beige">{items.map(item => <div key={item.id} className="flex justify-between gap-4 py-4 text-sm">
          <div><p className="font-medium">{item.product_name} × {item.quantity}</p>
            <p className="mt-1 text-xs text-muted">{item.selected_size} · {item.selected_colour} · {money(item.unit_price, order.currency)} each</p></div>
          <span>{money(item.subtotal, order.currency)}</span>
        </div>)}</div> : <p className="py-5 text-sm text-muted">No order items available.</p>}
        <dl className="space-y-2 border-t border-beige pt-4 text-sm">
          {[["Subtotal", order.subtotal], ["Shipping", order.shipping_cost], ["Total", order.total_amount]].map(([label, value]) =>
            <div key={label} className="flex justify-between gap-4"><dt>{label}</dt><dd>{money(Number(value), order.currency)}</dd></div>)}
        </dl>
      </section>
      <section className="border border-beige bg-ivory-light p-6">
        <h2 className="font-display text-xl font-bold uppercase">Customer &amp; delivery</h2>
        {[order.customer_name, order.customer_email, order.customer_phone, ...addressLines].filter(Boolean)
          .map((line, index) => <p key={index} className="mt-2 break-words text-sm text-muted">{line}</p>)}
        {!addressLines.length && <p className="mt-3 text-sm text-muted">Delivery address unavailable.</p>}
      </section>
    </div>
  </>;
}

export function RecentOrders({ result }: { result: OrdersResult }) {
  if (result.status !== "ready") return <Notice status={result.status} />;
  return result.orders.length ? <OrderTable orders={result.orders.slice(0, 4)} /> :
    <p className="border border-beige bg-ivory-light p-6 text-sm text-muted">No orders available.</p>;
}
