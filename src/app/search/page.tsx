import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search the NOREVA catalogue by product name, silhouette, or category.",
  alternates: {
    canonical: "/search",
  },
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-36 sm:px-8 lg:px-12">
          <div className="h-12 w-48 animate-pulse bg-stone" />
        </div>
      }
    >
      <SearchClient />
    </Suspense>
  );
}

