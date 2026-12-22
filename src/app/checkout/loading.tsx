export default function Loading() {
  return <div role="status" className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
    <div className="h-10 w-56 animate-pulse bg-stone" />
    <p className="mt-5 text-sm text-muted">Loading catalogue and bag preview…</p>
    <div className="mt-8 h-48 animate-pulse bg-stone/60" />
  </div>;
}
