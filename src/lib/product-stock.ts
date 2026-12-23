/** Inventory is tracked per product, across all sizes and colours. */
export function productStockState(stock: number | undefined, inBag = 0) {
  if (stock === undefined || !Number.isSafeInteger(stock) || stock < 0 ||
    !Number.isSafeInteger(inBag) || inBag < 0) {
    return { status: "unknown" as const, remaining: null };
  }
  const remaining = Math.max(0, stock - inBag);
  return {
    status: remaining === 0 ? "out" as const : remaining <= 5 ? "low" as const : "available" as const,
    remaining,
  };
}
