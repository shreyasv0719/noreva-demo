"use client";

import { useState } from "react";

export function ArchiveProductPreview({ name, onClose }: { name: string; onClose: () => void }) {
  const [reviewed, setReviewed] = useState(false);
  return <section className="my-5 border border-beige bg-ivory-light p-5">
    <h2 className="font-display text-xl font-bold uppercase">Archive preview</h2>
    <p className="mt-2 text-sm text-muted">{name} would be marked inactive. Historical order information should remain available.</p>
    <p className="mt-2 text-xs text-muted">Preview only. No product will be archived or deleted.</p>
    {reviewed && <p role="status" className="mt-3 text-sm font-semibold">Archive preview ready. The catalogue is unchanged.</p>}
    <div className="mt-4 flex flex-wrap gap-3">
      {!reviewed && <button type="button" className="bg-charcoal px-4 py-3 text-xs font-semibold uppercase text-ivory" onClick={() => setReviewed(true)}>Review archive</button>}
      <button type="button" className="border border-charcoal/30 px-4 py-3 text-xs font-semibold uppercase" onClick={onClose}>{reviewed ? "Close preview" : "Cancel"}</button>
    </div>
  </section>;
}
