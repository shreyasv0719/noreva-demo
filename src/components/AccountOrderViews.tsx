import Link from "next/link";
import { ArrowLeft, ArrowRight, ClipboardList } from "lucide-react";
import { ProductImage } from "./ProductImage";
import { OrderProgress } from "./OrderProgress";
import { ACCOUNT_PAGE_SIZE, type AccountOrderResult, type AccountOrdersResult } from "@/lib/account-orders";

const panel = "border border-beige bg-ivory-light p-6 sm:p-9";
const link = "text-sm font-semibold underline underline-offset-4";
const labels: Record<string, string> = {
  payment_pending: "Payment pending", confirmed: "Confirmed", processing: "Processing",
  shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled",
  pending: "Pending", paid: "Paid", failed: "Failed", refunded: "Refunded",
};
function date(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
}
function money(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(value));
  } catch {
    return currency + " " + Number(value).toFixed(2);
  }
}

export function AccountOrderHistory({ result }: { result: AccountOrdersResult }) {
  if (result.status !== "ready") return <p className="mt-5 text-sm text-muted">
    {result.status === "signed-out" ? "Sign in to view your orders." : "Order history is temporarily unavailable."}
  </p>;
  if (!result.orders.length) return <div className="mt-6 border border-dashed border-beige px-4 py-10 text-center">
    <ClipboardList aria-hidden="true" className="mx-auto h-8 w-8 text-muted" strokeWidth={1.3} />
    <p className="mt-3 text-sm text-muted">No orders to display.</p>
    <Link href="/shop" className={link + " mt-4 inline-block"}>Explore catalogue</Link>
  </div>;
  const pages = Math.ceil(result.total / ACCOUNT_PAGE_SIZE);
  return <>
    <div className="mt-6 divide-y divide-beige border-y border-beige">
      {result.orders.map(order => <article key={order.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <Link href={"/account/orders/" + order.id} className={link}>{order.order_number}</Link>
          <p className="mt-1 text-xs text-muted">{date(order.created_at)} · {labels[order.order_status] ?? order.order_status} · Payment {labels[order.payment_status] ?? order.payment_status}</p>
        </div>
        <p className="font-display text-lg font-semibold">{money(order.total_amount, order.currency)}</p>
      </article>)}
    </div>
    {pages > 1 && <nav aria-label="Order history pages" className="mt-5 flex items-center justify-between gap-3 text-sm">
      {result.page > 1 ? <Link href={"/account?page=" + (result.page - 1) + "#orders"} className={link}>Previous</Link> : <span />}
      <span className="text-muted">Page {result.page} of {pages}</span>
      {result.page < pages ? <Link href={"/account?page=" + (result.page + 1) + "#orders"} className={link}>Next</Link> : <span />}
    </nav>}
  </>;
}

export function AccountOrderDetail({ result }: { result: AccountOrderResult }) {
  if (result.status !== "ready") return <div className="mx-auto max-w-4xl px-5 pb-24 pt-32 lg:pt-40">
    <Link href="/account#orders" className={link}>Back to order history</Link>
    <p className="mt-6 text-sm text-muted">{result.status === "signed-out" ? "Sign in to view your orders." :
      result.status === "not-found" ? "Order not found." : "Order details are temporarily unavailable."}</p>
  </div>;
  const { order, items } = result;
  const address = result.address && typeof result.address === "object" && !Array.isArray(result.address)
    ? result.address as Record<string, unknown> : {};
  const addressLines = ["address_line_1", "address_line_2", "city", "state", "postal_code", "country"]
    .map(key => address[key]).filter((value): value is string => typeof value === "string" && Boolean(value.trim()));
  return <div className="mx-auto max-w-[1100px] px-5 pb-24 pt-32 sm:px-8 lg:pt-40">
    <Link href="/account#orders" className="inline-flex items-center gap-2 text-xs text-muted"><ArrowLeft className="h-4 w-4" /> Order history</Link>
    <header className="mt-5 border-b border-beige pb-8">
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">Client Atelier / Order</p>
      <h1 className="mt-2 break-words font-display text-3xl font-bold uppercase sm:text-5xl">{order.order_number}</h1>
      <p className="mt-3 text-sm text-muted">{date(order.created_at)} · {labels[order.order_status] ?? order.order_status} · Payment {labels[order.payment_status] ?? order.payment_status}</p>
    </header>
    <OrderProgress status={order.order_status} />
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(240px,1fr)]">
      <section className={panel}>
        <h2 className="font-display text-xl font-bold uppercase">Purchased pieces</h2>
        {items.length ? <div className="mt-5 divide-y divide-beige">{items.map(item => <article key={item.id} className="flex gap-4 py-4">
          <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-stone">
            <ProductImage src={item.product_image} alt="" sizes="64px" className="object-cover object-top" />
          </div>
          <div><h3 className="font-display font-semibold">{item.product_name}</h3>
            <p className="mt-1 text-xs text-muted">Size {item.selected_size} · {item.selected_colour} · Qty {item.quantity}</p>
            <p className="mt-2 text-sm">{money(item.subtotal, order.currency)}</p></div>
        </article>)}</div> : <p className="mt-4 text-sm text-muted">Order items are unavailable.</p>}
        <p className="mt-5 border-t border-beige pt-4 text-right font-semibold">Total {money(order.total_amount, order.currency)}</p>
      </section>
      <section className={panel}>
        <h2 className="font-display text-xl font-bold uppercase">Delivery &amp; payment</h2>
        <p className="mt-4 text-sm text-muted">Payment · {labels[order.payment_status] ?? order.payment_status}</p>
        <p className="mt-3 text-sm text-muted">{addressLines.length ? addressLines.join(", ") : "Delivery address unavailable."}</p>
      </section>
    </div>
    <Link href="/shop" className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest">Continue shopping <ArrowRight className="h-4 w-4" /></Link>
  </div>;
}
