import "server-only";
import { getCurrentUserProfile } from "./auth";
import { createServerSupabase } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export type AccountOrder = {
  id: string;
  order_number: string;
  created_at: string;
  order_status: string;
  payment_status: string;
  total_amount: number;
  currency: string;
};
export type AccountOrderItem = {
  id: string;
  product_name: string;
  product_image: string;
  selected_size: string;
  selected_colour: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
};
export type AccountOrdersResult =
  | { status: "ready"; orders: AccountOrder[]; total: number; page: number }
  | { status: "signed-out" | "unavailable" };
export type AccountOrderResult =
  | { status: "ready"; order: AccountOrder; items: AccountOrderItem[]; address: unknown }
  | { status: "signed-out" | "unavailable" | "not-found" };

const fields = "id, order_number, created_at, order_status, payment_status, total_amount, currency";
export const ACCOUNT_PAGE_SIZE = 20;

export async function fetchAccountOrders(page: number): Promise<AccountOrdersResult> {
  try {
    if (!isSupabaseConfigured()) return { status: "unavailable" };
    const profile = await getCurrentUserProfile();
    if (!profile) return { status: "signed-out" };
    const db = await createServerSupabase();
    if (!db) return { status: "unavailable" };
    const current = Number.isSafeInteger(page) && page > 0 && page <= 100000 ? page : 1;
    const start = (current - 1) * ACCOUNT_PAGE_SIZE;
    const { data, count, error } = await db.from("orders")
      .select(fields, { count: "exact" }).eq("customer_id", profile.id)
      .order("created_at", { ascending: false }).order("id", { ascending: false })
      .range(start, start + ACCOUNT_PAGE_SIZE - 1);
    if (error || !data || count === null) return { status: "unavailable" };
    return { status: "ready", orders: data as unknown as AccountOrder[], total: count, page: current };
  } catch {
    return { status: "unavailable" };
  }
}

export async function fetchAccountOrder(id: string): Promise<AccountOrderResult> {
  try {
    if (!isSupabaseConfigured()) return { status: "unavailable" };
    const profile = await getCurrentUserProfile();
    if (!profile) return { status: "signed-out" };
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return { status: "not-found" };
    const db = await createServerSupabase();
    if (!db) return { status: "unavailable" };
    const { data, error } = await db.from("orders")
      .select(fields + ", shipping_address, order_items(id, product_name, product_image, selected_size, selected_colour, quantity, unit_price, subtotal)")
      .eq("customer_id", profile.id).eq("id", id).maybeSingle();
    if (error) return { status: "unavailable" };
    if (!data) return { status: "not-found" };
    const row = data as unknown as AccountOrder & { shipping_address: unknown; order_items: AccountOrderItem[] | null };
    const { shipping_address, order_items, ...order } = row;
    return { status: "ready", order, items: order_items ?? [], address: shipping_address };
  } catch {
    return { status: "unavailable" };
  }
}
