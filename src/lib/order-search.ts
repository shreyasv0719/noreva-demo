export function filterOrderSummaries<T extends {
  order_number: string; customer_name: string; order_status: string; payment_status: string;
}>(orders: T[], status: string, query: string): T[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return orders.filter(order => {
    if (status !== "all" && order.order_status !== status) return false;
    const text = [order.order_number, order.customer_name, order.order_status, order.payment_status].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  });
}
