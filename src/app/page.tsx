import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — Beyond the Ordinary.`,
  description:
    "Discover NOREVA — contemporary fashion and architectural streetwear designed for individuality and creative self-expression.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return <HomeClient />;
}
