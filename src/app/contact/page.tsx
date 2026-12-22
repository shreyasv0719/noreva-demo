import { storefrontMetadata } from "@/lib/storefront-metadata";
import type { Metadata } from "next";
import { ContactClient } from "@/components/ContactClient";

export const metadata: Metadata = storefrontMetadata({
  title: "Contact",
  description: "Get in touch with NOREVA for sizing guidance and collection enquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactClient />;
}

