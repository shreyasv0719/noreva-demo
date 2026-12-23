import "server-only";
import { requireAdminProfile } from "./auth";
import { createServerSupabase } from "./supabase/server";

export const ORDER_STATUSES = ["payment_pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = typeof ORDER_STATUSES[number];
export type OrderSummary = {
  id: string;
  order_number: string;
  customer_name: string;
  total_amount: number;
  currency: string;
  order_status: OrderStatus;
  payment_status: string;
  created_at: string;
};
export type AdminOrder = OrderSummary & {
  customer_email: string;
  customer_phone: string;
  shipping_address: unknown;
  subtotal: number;
  shipping_cost: number;
};
export type AdminOrderItem = {
  id: string;
  product_name: string;
  selected_size: string;
  selected_colour: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
};
export type OrdersResult =
  | { status: "ready"; orders: OrderSummary[] }
  | { status: "restricted" | "unavailable" };
export type OrderResult =
  | { status: "ready"; order: AdminOrder; items: AdminOrderItem[] }
  | { status: "restricted" | "unavailable" | "not-found" };

const summaryFields = "id, order_number, customer_name, total_amount, currency, order_status, payment_status, created_at";
const fields = "id, order_number, customer_name, customer_email, customer_phone, shipping_address, subtotal, shipping_cost, total_amount, currency, order_status, payment_status, created_at";

export async function fetchAdminOrders(): Promise<OrdersResult> {
  try {
    if (!(await requireAdminProfile())) return { status: "restricted" };
    const db = await createServerSupabase();
    if (!db) return { status: "unavailable" };
    const orders: OrderSummary[] = [];
    const size = 500;
    for (let start = 0; ; start += size) {
      const { data, error } = await db.from("orders").select(summaryFields)
        .order("created_at", { ascending: false }).order("id", { ascending: false })
        .range(start, start + size - 1);
      if (error || !data) return { status: "unavailable" };
      orders.push(...data as unknown as OrderSummary[]);
      if (data.length < size) break;
    }
    return { status: "ready", orders };
  } catch {
    return { status: "unavailable" };
  }
}

export async function fetchAdminOrder(id: string): Promise<OrderResult> {
  try {
    if (!(await requireAdminProfile())) return { status: "restricted" };
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return { status: "not-found" };
    const db = await createServerSupabase();
    if (!db) return { status: "unavailable" };
    const { data, error } = await db.from("orders")
      .select(fields + ", order_items(id, product_name, selected_size, selected_colour, quantity, unit_price, subtotal)")
      .eq("id", id).maybeSingle();
    if (error) return { status: "unavailable" };
    if (!data) return { status: "not-found" };
    const row = data as unknown as AdminOrder & { order_items: AdminOrderItem[] };
    const { order_items, ...order } = row;
    return { status: "ready", order, items: order_items ?? [] };
  } catch {
    return { status: "unavailable" };
  }
}
