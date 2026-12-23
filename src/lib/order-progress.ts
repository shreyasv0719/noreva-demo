export const fulfilmentStages = [
  ["payment_pending", "Payment pending"],
  ["confirmed", "Confirmed"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
] as const;

/** Describe the current status without inventing events or timestamps. */
export function getOrderProgress(status: string) {
  const index = fulfilmentStages.findIndex(([key]) => key === status);
  if (index < 0) return { kind: status === "cancelled" ? "cancelled" as const : "unknown" as const, status };
  return {
    kind: "progress" as const,
    stages: fulfilmentStages.map(([key, label], position) => ({
      key, label, state: position === index ? "current" as const : position < index ? "earlier" as const : "upcoming" as const,
    })),
  };
}
