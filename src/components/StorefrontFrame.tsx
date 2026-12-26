"use client";

import type { ReactNode } from "react";
import { StoreProvider } from "@/context/StoreContext";
import { usePathname } from "next/navigation";

export function StorefrontFrame({ header, footer, floating, children }: {
  header: ReactNode;
  footer: ReactNode;
  floating: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/studio" ||
    pathname.startsWith("/studio/")
  ) {
    return <>{children}</>;
  }
  return <StoreProvider>
    <a href="#main-content" className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:not-sr-only focus:bg-ivory focus:px-4 focus:py-3 focus:text-charcoal">Skip to content</a>
    {header}<main id="main-content" tabIndex={-1} className="min-h-screen">{children}</main>{footer}{floating}
  </StoreProvider>;
}
