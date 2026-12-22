import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = storefrontMetadata({
  title: "Shipping & Returns",
  description: "Read NOREVA’s illustrative shipping, returns and sizing information.",
  path: "/shipping-returns",
});

export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 lg:pt-40">
      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
        Client Care
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
        Shipping & Returns
      </h1>
      <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted">
        Illustrative Policy — Concept Demo Only
      </p>

      <div className="mt-10 space-y-8 border-t border-beige pt-10 text-sm leading-relaxed text-charcoal/85">
        <section>
          <h2 className="font-display text-lg font-bold uppercase">
            Standard & Express Dispatch (Demo)
          </h2>
          <p className="mt-2 text-muted">
            This storefront is a frontend demonstration; no physical merchandise
            is shipped. In a live launch, standard orders would typically
            dispatch within 1–2 business days with tracked courier delivery.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold uppercase">
            Returns & Exchanges (Demo)
          </h2>
          <p className="mt-2 text-muted">
            In production, unworn items with original tags would be eligible for
            return or size exchange within 30 days of delivery.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold uppercase">
            Sizing Guidance
          </h2>
          <p className="mt-2 text-muted">
            Because many NOREVA silhouettes feature relaxed or oversized
            proportions, review the Fit Note on each product page or reach out
            via our{" "}
            <Link href="/contact" className="text-charcoal underline underline-offset-4">
              Contact page
            </Link>{" "}
            for sizing questions.
          </p>
        </section>
      </div>
    </div>
  );
}

