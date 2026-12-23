"use client";

import { useEffect, useRef, useState } from "react";
import { Check, MapPin, Plus } from "lucide-react";
import {
  addressListSchema, defaultPreviewAddress, emptyAddress, removePreviewAddress, upsertPreviewAddress,
  validateAddress, type AddressErrors, type AddressFields, type PreviewAddress,
} from "@/lib/account-address-preview";

const primary = "inline-flex min-h-10 items-center justify-center gap-2 bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ivory disabled:opacity-50";
const secondary = "inline-flex min-h-10 items-center justify-center border border-charcoal/30 px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:border-charcoal";
const field = "min-h-11 w-full border border-beige bg-ivory px-3 py-2 text-sm";
const fields: { key: Exclude<keyof AddressFields, "is_default">; label: string; autoComplete: string; optional?: boolean }[] = [
  { key: "full_name", label: "Recipient name", autoComplete: "shipping name" },
  { key: "phone", label: "Phone number", autoComplete: "shipping tel" },
  { key: "address_line_1", label: "Address line 1", autoComplete: "shipping address-line1" },
  { key: "address_line_2", label: "Address line 2", autoComplete: "shipping address-line2", optional: true },
  { key: "city", label: "City", autoComplete: "shipping address-level2" },
  { key: "state", label: "State / region", autoComplete: "shipping address-level1" },
  { key: "postal_code", label: "Postal code", autoComplete: "shipping postal-code" },
  { key: "country", label: "Country", autoComplete: "shipping country-name" },
];

function AddressEditor({ initial, editing, onApply, onCancel }: {
  initial: AddressFields; editing: boolean; onApply: (value: AddressFields) => void; onCancel: () => void;
}) {
  const [value, setValue] = useState(initial);
  const [errors, setErrors] = useState<AddressErrors>({});
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateAddress(value);
    setErrors(result.errors);
    if (result.value) onApply(result.value);
    else {
      const first = Object.keys(result.errors)[0];
      event.currentTarget.querySelector<HTMLElement>(`#address-${first}`)?.focus();
    }
  }
  return <form noValidate onSubmit={submit} className="mt-5 border border-beige bg-ivory p-4 sm:p-6">
    <h3 className="font-display text-lg font-bold uppercase">{editing ? "Edit address preview" : "Add address preview"}</h3>
    {Object.keys(errors).length > 0 && <p role="alert" className="mt-3 text-sm text-terracotta">Please correct the highlighted fields.</p>}
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      {fields.map(({ key, label, autoComplete, optional }) => <div key={key} className={key.startsWith("address_line") ? "sm:col-span-2" : ""}>
        <label htmlFor={`address-${key}`} className="mb-1.5 block text-xs font-semibold">{label}{optional ? " (optional)" : ""}</label>
        <input id={`address-${key}`} autoComplete={autoComplete} type={key === "phone" ? "tel" : "text"} className={field}
          value={value[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `address-error-${key}` : undefined}
          onChange={event => {
            const next = event.target.value;
            setValue(previous => ({ ...previous, [key]: next }));
            setErrors(previous => ({ ...previous, [key]: undefined }));
          }} />
        {errors[key] && <p id={`address-error-${key}`} className="mt-1 text-xs text-terracotta">{errors[key]}</p>}
      </div>)}
    </div>
    <label className="mt-4 flex items-center gap-2 text-sm">
      <input type="checkbox" checked={value.is_default} onChange={event => setValue(previous => ({ ...previous, is_default: event.target.checked }))} />
      Make default in preview
    </label>
    <div className="mt-5 flex flex-wrap gap-3">
      <button type="submit" className={primary}>Apply to preview</button>
      <button type="button" className={secondary} onClick={onCancel}>Cancel</button>
    </div>
  </form>;
}

export function AccountAddresses({ name, phone }: { name: string; phone: string }) {
  const [original, setOriginal] = useState<PreviewAddress[]>([]);
  const [addresses, setAddresses] = useState<PreviewAddress[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [editor, setEditor] = useState<{ id?: string; value: AddressFields } | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [notice, setNotice] = useState("");
  const nextId = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/account/addresses", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("Unavailable");
        const data = await response.json();
        const parsed = addressListSchema.parse(data.addresses);
        if (controller.signal.aborted) return;
        setOriginal(parsed);
        setAddresses(parsed);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  function apply(value: AddressFields) {
    const id = editor?.id ?? `preview-${++nextId.current}`;
    setAddresses(previous => upsertPreviewAddress(previous, { ...value, id }));
    setNotice(editor?.id ? "Address updated in preview." : "Address added to preview.");
    setEditor(null);
  }

  const dirty = JSON.stringify(addresses) !== JSON.stringify(original);
  return <section id="addresses" className="scroll-mt-28 border border-beige bg-ivory-light p-6 sm:p-9">
    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">02 / Delivery</p>
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-2xl font-bold uppercase tracking-tight">Saved Addresses</h2>
      {status === "ready" && !editor && !removeId && !resetConfirm && <button type="button" className={primary} onClick={() => {
        setNotice("");
        setEditor({ value: { ...emptyAddress(name, phone), is_default: addresses.length === 0 } });
      }}><Plus className="h-4 w-4" /> Add address</button>}
    </div>
    <p className="mt-3 text-sm text-muted">Address changes are preview-only. They disappear when you leave or refresh this page.</p>
    {status === "loading" && <p role="status" className="mt-5 animate-pulse text-sm text-muted motion-reduce:animate-none">Loading saved addresses…</p>}
    {status === "error" && <div role="alert" className="mt-5 border border-beige bg-stone/40 p-4 text-sm">
      Saved addresses could not be loaded.
      <button type="button" className="ml-2 font-semibold underline" onClick={() => { setStatus("loading"); setAttempt(n => n + 1); }}>Try again</button>
    </div>}
    {status === "ready" && <>
      {notice && <p role="status" className="mt-4 flex items-center gap-2 text-sm"><Check className="h-4 w-4" /> {notice}</p>}
      {editor && <AddressEditor key={editor.id ?? "new"} initial={editor.value} editing={Boolean(editor.id)}
        onApply={apply} onCancel={() => { setEditor(null); setNotice("Preview edit cancelled."); }} />}
      {addresses.length === 0 && !editor && <div className="mt-5 border border-dashed border-beige p-6 text-center">
        <MapPin aria-hidden="true" className="mx-auto h-7 w-7 text-muted" />
        <p className="mt-2 text-sm text-muted">No delivery addresses to display.</p>
      </div>}
      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {addresses.map(address => <article key={address.id} className="border border-beige bg-ivory p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold">{address.full_name}</h3>
            {address.is_default && <span className="bg-charcoal px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-ivory">Default</span>}
          </div>
          <address className="mt-2 space-y-1 break-words text-sm not-italic text-muted">
            {[address.address_line_1, address.address_line_2, address.city + ", " + address.state + " " + address.postal_code,
              address.country, address.phone].filter(Boolean).map((line, index) => <p key={index}>{line}</p>)}
          </address>
          {removeId === address.id ? <div className="mt-4 border-t border-beige pt-3">
            <p className="text-sm">Remove this address from the preview?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={secondary} onClick={() => {
                setAddresses(previous => removePreviewAddress(previous, address.id));
                setRemoveId(null); setNotice("Address removed from preview.");
              }}>Remove preview</button>
              <button type="button" className={secondary} onClick={() => setRemoveId(null)}>Cancel</button>
            </div>
          </div> : <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-beige pt-3 text-xs font-semibold">
            <button type="button" disabled={Boolean(editor || removeId || resetConfirm)} className="underline disabled:opacity-40" onClick={() => {
              const { id, ...value } = address;
              setEditor({ id, value }); setNotice("");
            }}>Edit preview</button>
            <button type="button" disabled={Boolean(editor || removeId || resetConfirm)} className="underline disabled:opacity-40"
              onClick={() => { setRemoveId(address.id); setNotice(""); }}>Remove preview</button>
            {!address.is_default && <button type="button" disabled={Boolean(editor || removeId || resetConfirm)} className="underline disabled:opacity-40"
              onClick={() => { setAddresses(previous => defaultPreviewAddress(previous, address.id)); setNotice("Default address changed in preview."); }}>
              Set as default preview
            </button>}
          </div>}
        </article>)}
      </div>
      {dirty && !editor && !removeId && <div className="mt-5">
        {resetConfirm ? <div className="border border-beige p-4">
          <p className="text-sm">Discard all local preview changes?</p>
          <div className="mt-2 flex gap-2">
            <button type="button" className={secondary} onClick={() => {
              setAddresses(original); setResetConfirm(false); setNotice("Preview reset to the loaded addresses.");
            }}>Discard changes</button>
            <button type="button" className={secondary} onClick={() => setResetConfirm(false)}>Cancel</button>
          </div>
        </div> : <button type="button" className="text-xs font-semibold underline" onClick={() => setResetConfirm(true)}>Reset preview</button>}
      </div>}
    </>}
  </section>;
}
