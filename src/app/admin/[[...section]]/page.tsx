import { fetchAdminDashboard } from "@/lib/admin-dashboard";
import { fetchAdminCustomers } from "@/lib/admin-customers";
import { AdminCustomers } from "@/components/admin/AdminCustomers";
import { fetchAdminOrder, fetchAdminOrders } from "@/lib/admin-orders";
import { AdminOrders, AdminOrderDetail } from "@/components/admin/AdminOrders";
import { notFound } from "next/navigation";
import { fetchAdminCatalog } from "@/lib/admin-catalog";
import { AdminProducts } from "@/components/admin/AdminProducts";
import { AdminScreen } from "@/components/admin/AdminScreen";

export default async function AdminPage({ params }: { params: Promise<{ section?: string[] }> }) {
  const section = (await params).section ?? [];
  const [area, id] = section;
  const valid = section.length === 0 ||
    (section.length === 1 && ["products", "orders", "customers"].includes(area)) ||
    (section.length === 2 && area === "orders" && Boolean(id));
  if (!valid) notFound();
  if (area === "customers") return <AdminCustomers result={await fetchAdminCustomers()} />;
  if (area === "orders") {
    return id ? <AdminOrderDetail result={await fetchAdminOrder(id)} /> : <AdminOrders result={await fetchAdminOrders()} />;
  }
  if (area === "products") {
    const catalog = await fetchAdminCatalog();
    return <AdminProducts catalog={catalog} />;
  }
  return <AdminScreen result={await fetchAdminDashboard()} />;
}
