"use client";

import { useState } from "react";
import { fulfilmentStages } from "@/lib/order-progress";

const button = "inline-flex min-h-10 items-center justify-center border border-charcoal/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider";
const field = "mt-1 min-h-11 w-full border border-beige bg-ivory px-3 py-2 text-sm";

export function OrderStatusPreview({ status }: { status: string }) {
  const [selected, setSelected] = useState(status);
  const [carrier, setCarrier] = useState("");
  const [tracking, setTracking] = useState("");
  const [review, setReview] = useState(false);
  return <section className="mt-6 border border-beige bg-ivory-light p-5 sm:p-6">
    <h2 className="font-display text-xl font-bold uppercase">Fulfilment controls</h2>
    <p className="mt-2 text-sm text-muted">Preview only. Status and tracking changes are not saved.</p>
    {review ? <div className="mt-4">
      <p role="status" className="text-sm">Preview ready. The recorded order remains unchanged.</p>
      <dl className="mt-3 space-y-2 text-sm">
        <div><dt className="inline font-semibold">Status · </dt><dd className="inline">{[...fulfilmentStages, ["cancelled", "Cancelled"]].find(([key]) => key === selected)?.[1] ?? selected}</dd></div>
        {selected === "shipped" && carrier.trim() && <div><dt className="inline font-semibold">Carrier · </dt><dd className="inline">{carrier}</dd></div>}
        {selected === "shipped" && tracking.trim() && <div><dt className="inline font-semibold">Tracking · </dt><dd className="inline">{tracking}</dd></div>}
      </dl>
      <button type="button" className={button + " mt-4"} onClick={() => setReview(false)}>Back to preview</button>
    </div> : <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="text-xs font-semibold">Proposed status
        <select className={field} value={selected} onChange={event => setSelected(event.target.value)}>
          {status && ![...fulfilmentStages.map(([key]) => key as string), "cancelled"].includes(status) && <option value={status}>{status}</option>}
          {[...fulfilmentStages, ["cancelled", "Cancelled"]].map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      {selected === "shipped" && <>
        <label className="text-xs font-semibold">Carrier (optional)<input className={field} value={carrier} onChange={e => setCarrier(e.target.value)} /></label>
        <label className="text-xs font-semibold">Tracking reference (optional)<input className={field} value={tracking} onChange={e => setTracking(e.target.value)} /></label>
      </>}
      <div className="flex flex-wrap items-end gap-2">
        <button type="button" className={button} onClick={() => setReview(true)}>Review preview</button>
        <button type="button" className={button} onClick={() => { setSelected(status); setCarrier(""); setTracking(""); }}>Reset</button>
      </div>
    </div>}
  </section>;
}
