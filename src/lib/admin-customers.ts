import "server-only";
import { requireAdminProfile } from "./auth";
import { createServerSupabase } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export type CustomerStats = { orderCount: number; spending: { currency: string; amount: number }[] };
export type AdminCustomer = {
  id: string;
  full_name: string | null;
  email: string;
  phone: string | null;
  role: "customer" | "admin";
  stats: CustomerStats | null;
};
export type CustomersResult =
  | { status: "ready"; customers: AdminCustomer[]; statsAvailable: boolean }
  | { status: "restricted" | "unavailable" };

type ProfileRow = Omit<AdminCustomer, "stats">;
type OrderRow = {
  id: string;
  customer_id: string | null;
  total_amount: number | string;
  currency: string;
  payment_status: string;
};

export async function fetchAdminCustomers(): Promise<CustomersResult> {
  try {
    if (!isSupabaseConfigured()) return { status: "unavailable" };
    if (!(await requireAdminProfile())) return { status: "restricted" };
    const db = await createServerSupabase();
    if (!db) return { status: "unavailable" };

    const profiles: ProfileRow[] = [];
    const size = 500;
    for (let start = 0; ; start += size) {
      const { data, error } = await db.from("profiles")
        .select("id, full_name, email, phone, role")
        .order("id", { ascending: true }).range(start, start + size - 1);
      if (error || !data) return { status: "unavailable" };
      profiles.push(...data as unknown as ProfileRow[]);
      if (data.length < size) break;
    }

    // Aggregate linked orders separately so the API's embedded-row limit cannot
    // silently truncate a customer's totals. Keep currencies separate.
    const stats = new Map<string, { count: number; paise: Map<string, number> }>();
    let statsAvailable = true;
    try {
      for (let start = 0; profiles.length > 0; start += size) {
        const { data, error } = await db.from("orders")
          .select("id, customer_id, total_amount, currency, payment_status")
          .not("customer_id", "is", null)
          .order("id", { ascending: true }).range(start, start + size - 1);
        if (error || !data) throw new Error("Order totals unavailable");
        for (const row of data as unknown as OrderRow[]) {
          if (!row.customer_id) continue;
          const entry = stats.get(row.customer_id) ?? { count: 0, paise: new Map<string, number>() };
          entry.count += 1;
          if (row.payment_status === "paid") {
            const amount = Number(row.total_amount);
            if (!Number.isFinite(amount) || !row.currency) throw new Error("Invalid order total");
            entry.paise.set(row.currency, (entry.paise.get(row.currency) ?? 0) + Math.round(amount * 100));
          }
          stats.set(row.customer_id, entry);
        }
        if (data.length < size) break;
      }
    } catch {
      statsAvailable = false;
    }
    return {
      status: "ready",
      statsAvailable,
      customers: profiles.map(profile => {
        const entry = stats.get(profile.id);
        return {
          ...profile,
          stats: statsAvailable ? {
            orderCount: entry?.count ?? 0,
            spending: Array.from(entry?.paise ?? [], ([currency, amount]) => ({ currency, amount: amount / 100 })),
          } : null,
        };
      }),
    };
  } catch {
    return { status: "unavailable" };
  }
}
