"use client";

import Link from "next/link";

export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="mx-auto max-w-2xl px-5 pb-24 pt-32 text-center lg:pt-40">
    <section role="alert" className="border border-beige bg-ivory-light p-7 sm:p-10">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">NOREVA</p>
      <h1 className="mt-3 font-display text-3xl font-bold uppercase sm:text-4xl">Page unavailable</h1>
      <p className="mt-3 text-sm text-muted">This page could not be loaded. Try again or return to the shop.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="bg-charcoal px-5 py-3 text-xs font-semibold uppercase tracking-widest text-ivory">Try again</button>
        <Link href="/shop" className="border border-charcoal/30 px-5 py-3 text-xs font-semibold uppercase tracking-widest">Explore shop</Link>
      </div>
    </section>
  </div>;
}
