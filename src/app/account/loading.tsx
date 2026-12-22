export default function AccountLoading() {
  return (
    <div role="status" aria-label="Loading account page" className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <div className="h-3 w-32 bg-stone motion-safe:animate-pulse" />
      <div className="mt-4 h-12 w-64 max-w-full bg-stone motion-safe:animate-pulse" />
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="h-36 border border-beige bg-ivory-light motion-safe:animate-pulse lg:col-span-3" />
        <div className="h-64 border border-beige bg-stone/50 motion-safe:animate-pulse lg:col-span-9" />
      </div>
      <span className="sr-only">Loading account page</span>
    </div>
  );
}
