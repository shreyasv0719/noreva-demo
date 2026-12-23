"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { addressListSchema, type PreviewAddress } from "@/lib/account-address-preview";

const button = "inline-flex min-h-10 items-center border border-charcoal/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider";

export function CheckoutAddressPreview() {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "signed-out" | "error">("idle");
  const [addresses, setAddresses] = useState<PreviewAddress[]>([]);
  const [selected, setSelected] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function load() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    try {
      const response = await fetch("/api/account/addresses", { signal: controller.signal, cache: "no-store" });
      if (controller.signal.aborted) return;
      if (response.status === 401) { setStatus("signed-out"); return; }
      if (!response.ok) throw new Error("Unavailable");
      const data = await response.json();
      const parsed = addressListSchema.parse(data.addresses);
      if (controller.signal.aborted) return;
      setAddresses(parsed);
      setStatus("ready");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    }
  }

  return <div className="mt-4 border-t border-beige pt-4">
    <p className="text-xs text-muted">Select a saved address for this preview only.</p>
    {status === "idle" && <button type="button" className={button + " mt-3"} onClick={load}>View saved addresses</button>}
    {status === "loading" && <p role="status" className="mt-3 text-sm text-muted">Loading saved addresses…</p>}
    {status === "signed-out" && <p className="mt-3 text-sm text-muted"><Link href="/login" className="font-semibold underline">Sign in</Link> to view saved addresses.</p>}
    {status === "error" && <div role="alert" className="mt-3 text-sm text-muted">
      Saved addresses could not be loaded. <button type="button" className="font-semibold underline" onClick={load}>Retry</button>
    </div>}
    {status === "ready" && (addresses.length === 0 ? <p className="mt-3 text-sm text-muted">
      No saved addresses. <Link href="/account#addresses" className="font-semibold underline">View account addresses</Link>
    </p> : <fieldset className="mt-3 space-y-2">
      <legend className="sr-only">Saved delivery address preview</legend>
      {addresses.map(address => <label key={address.id} className="flex items-start gap-3 border border-beige bg-ivory p-3 text-sm">
        <input type="radio" name="checkout-address-preview" value={address.id} checked={selected === address.id}
          onChange={() => setSelected(address.id)} className="mt-1" />
        <span><span className="font-semibold">{address.full_name}</span>{address.is_default && <span className="ml-2 text-xs text-muted">Default</span>}
          <span className="mt-1 block text-xs text-muted">{[address.address_line_1, address.address_line_2, address.city, address.state, address.postal_code, address.country].filter(Boolean).join(", ")}</span>
        </span>
      </label>)}
      {selected && <p role="status" className="text-xs text-muted">Address selected for preview. No order will be placed.</p>}
    </fieldset>)}
  </div>;
}
