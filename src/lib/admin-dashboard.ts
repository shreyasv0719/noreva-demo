import "server-only";
import { requireAdminProfile } from "./auth";
import { createServerSupabase } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";
import { ORDER_STATUSES, type OrderStatus, type OrdersResult } from "./admin-orders";

export type DashboardData = {
  products: number | null;
  availableProducts: number | null;
  customers: number | null;
  orders: number | null;
  revenue: { currency: string; amount: number }[] | null;
  statuses: { status: OrderStatus; count: number }[] | null;
  recent: OrdersResult;
};
export type DashboardResult =
  | { status: "ready"; data: DashboardData }
  | { status: "restricted" | "unavailable" };

type OrderMetricRow = {
  id: string;
  order_status: OrderStatus;
  payment_status: string;
  total_amount: number | string;
  currency: string;
};

export async function fetchAdminDashboard(): Promise<DashboardResult> {
  try {
    if (!isSupabaseConfigured()) return { status: "unavailable" };
    if (!(await requireAdminProfile())) return { status: "restricted" };
    const db = await createServerSupabase();
    if (!db) return { status: "unavailable" };

    async function count(table: "products" | "profiles", filter?: "available" | "customers") {
      try {
        const base = db!.from(table).select("id", { count: "exact", head: true });
        const query = filter === "available" ? base.eq("is_active", true).gt("stock_quantity", 0)
          : filter === "customers" ? base.eq("role", "customer") : base;
        const { count: total, error } = await query;
        return error ? null : total;
      } catch {
        return null;
      }
    }

    async function orderMetrics(): Promise<Pick<DashboardData, "orders" | "revenue" | "statuses">> {
      const unavailable = { orders: null, revenue: null, statuses: null };
      try {
        const counts = new Map<OrderStatus, number>(ORDER_STATUSES.map(s => [s, 0]));
        const revenue = new Map<string, number>();
        let total = 0;
        const size = 500;
        for (let start = 0; ; start += size) {
          const { data, error } = await db!.from("orders")
            .select("id, order_status, payment_status, total_amount, currency")
            .order("id", { ascending: true }).range(start, start + size - 1);
          if (error || !data) return unavailable;
          for (const row of data as unknown as OrderMetricRow[]) {
            total += 1;
            counts.set(row.order_status, (counts.get(row.order_status) ?? 0) + 1);
            if (row.payment_status === "paid") {
              const minor = Math.round(Number(row.total_amount) * 100);
              if (!Number.isSafeInteger(minor) || !row.currency) return unavailable;
              const sum = (revenue.get(row.currency) ?? 0) + minor;
              if (!Number.isSafeInteger(sum)) return unavailable;
              revenue.set(row.currency, sum);
            }
          }
          if (data.length < size) break;
        }
        return {
          orders: total,
          revenue: Array.from(revenue, ([currency, minor]) => ({ currency, amount: minor / 100 })),
          statuses: Array.from(counts, ([status, count]) => ({ status, count })),
        };
      } catch {
        return unavailable;
      }
    }

    async function recentOrders(): Promise<OrdersResult> {
      try {
        const { data, error } = await db!.from("orders")
          .select("id, order_number, customer_name, total_amount, currency, order_status, payment_status, created_at")
          .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(4);
        return error || !data ? { status: "unavailable" } : { status: "ready", orders: data as unknown as Extract<OrdersResult, { status: "ready" }>["orders"] };
      } catch {
        return { status: "unavailable" };
      }
    }

    const [products, availableProducts, customers, metrics, recent] = await Promise.all([
      count("products"), count("products", "available"), count("profiles", "customers"),
      orderMetrics(), recentOrders(),
    ]);
    return { status: "ready", data: { products, availableProducts, customers, ...metrics, recent } };
  } catch {
    return { status: "unavailable" };
  }
}
