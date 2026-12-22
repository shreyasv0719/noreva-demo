import type { Metadata } from "next";
import { fetchAccountOrder } from "@/lib/account-orders";
import { AccountOrderDetail } from "@/components/AccountOrderViews";

export const metadata: Metadata = { title: "Order details", robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AccountOrderDetail result={await fetchAccountOrder(id)} />;
}
