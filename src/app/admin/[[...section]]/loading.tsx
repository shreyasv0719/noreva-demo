export default function AdminLoading() {
  return (
    <div role="status" aria-live="polite" className="border border-beige bg-ivory-light p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Studio workspace</p>
      <p className="mt-3 font-display text-xl font-bold uppercase">Loading workspace…</p>
    </div>
  );
}
