import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";

export const metadata: Metadata = storefrontMetadata({
  title: "Privacy Policy",
  description: "Read the privacy information for the NOREVA concept storefront.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 lg:pt-40">
      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
        Legal & Information
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted">
        Concept Store Demonstration Notice
      </p>

      <div className="mt-10 space-y-8 border-t border-beige pt-10 text-sm leading-relaxed text-charcoal/85">
        <section>
          <h2 className="font-display text-lg font-bold uppercase">
            1. Demo Website Purpose
          </h2>
          <p className="mt-2 text-muted">
            NOREVA is a fictional contemporary fashion concept store created for
            portfolio and demonstration purposes. It does not operate as a real
            retail business, does not process real orders, and does not accept
            payments or sensitive financial information.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold uppercase">
            2. Local Browser Storage
          </h2>
          <p className="mt-2 text-muted">
            Your shopping bag and wishlist selections are stored solely inside
            your own browser using `localStorage` so they persist across page
            refreshes. No cart or wishlist data is transmitted to an external
            server.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold uppercase">
            3. Forms & Newsletter
          </h2>
          <p className="mt-2 text-muted">
            The newsletter and contact enquiry forms perform client-side
            validation only. Submitted values are never stored in a database,
            subscribed to a mailing list, or shared with third parties.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold uppercase">
            4. External Links
          </h2>
          <p className="mt-2 text-muted">
            Clicking WhatsApp enquiry buttons opens WhatsApp in a new tab using
            a configurable placeholder phone number. Any interactions on
            external platforms are governed by their respective privacy policies.
          </p>
        </section>
      </div>
    </div>
  );
}

