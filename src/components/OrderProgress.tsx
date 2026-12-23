import { getOrderProgress } from "@/lib/order-progress";

export function OrderProgress({ status }: { status: string }) {
  const progress = getOrderProgress(status);
  if (progress.kind !== "progress") return <p className="mt-4 text-sm text-muted">
    {progress.kind === "cancelled" ? "Order cancelled." : "Order status: " + (progress.status || "Unavailable")}
  </p>;
  return <section aria-label="Order progress" className="mt-5 border border-beige bg-ivory-light p-5 sm:p-6">
    <h2 className="font-display text-lg font-bold uppercase">Order progress</h2>
    <p className="mt-1 text-xs text-muted">Based on the current order status.</p>
    <ol className="mt-4 grid gap-3 sm:grid-cols-5">
      {progress.stages.map(stage => <li key={stage.key} aria-current={stage.state === "current" ? "step" : undefined}
        className={`border-t-2 pt-2 text-xs ${stage.state === "current" ? "border-charcoal font-semibold text-charcoal" : stage.state === "earlier" ? "border-charcoal/40 text-charcoal" : "border-beige text-muted"}`}>
        {stage.label}
        {stage.state === "current" && <span className="mt-1 block text-[10px] uppercase tracking-wider">Current</span>}
      </li>)}
    </ol>
  </section>;
}
