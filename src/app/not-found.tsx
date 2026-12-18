import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[78vh] flex-col items-center justify-center px-5 pt-28 text-center">
      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
        Error 404
      </p>
      <h1 className="mt-3 font-display text-6xl font-bold uppercase tracking-[-0.04em] sm:text-8xl">
        Out of <span className="font-serif font-normal italic">frame.</span>
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The page you&apos;re looking for could not be found. It may have moved or
        the URL may be incorrect.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-charcoal px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory hover:opacity-85"
        >
          Return Home <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 border border-charcoal/30 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] hover:border-charcoal"
        >
          Explore Shop
        </Link>
      </div>
    </div>
  );
}

