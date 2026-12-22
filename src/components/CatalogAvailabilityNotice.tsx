"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function CatalogAvailabilityNotice() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <div role="status" className="mt-4 border border-beige bg-stone/40 p-3 text-xs text-muted">
    <p>Live catalogue availability could not be verified. Any displayed local prices are estimates.</p>
    <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}
      className="mt-2 font-semibold text-charcoal underline underline-offset-4">
      {pending ? "Refreshing…" : "Retry catalogue"}
    </button>
  </div>;
}
