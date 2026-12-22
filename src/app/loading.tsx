export default function StorefrontLoading() {
  return <div role="status" className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
    <p className="text-sm text-muted">Loading NOREVA…</p>
    <div className="mt-5 h-10 w-56 max-w-full bg-stone motion-safe:animate-pulse" />
    <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map(i => <div key={i} className="aspect-[3/4] bg-stone/60 motion-safe:animate-pulse" />)}
    </div>
  </div>;
}
