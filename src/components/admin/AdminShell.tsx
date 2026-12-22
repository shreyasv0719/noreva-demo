"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ClipboardList, LayoutDashboard, Package, Users } from "lucide-react";

const navigation = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
      <div className="min-h-screen bg-ivory text-charcoal lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="border-b border-beige bg-charcoal text-ivory lg:min-h-screen lg:border-b-0">
          <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-8">
            <Link href="/admin" className="font-display text-xl font-bold tracking-[0.24em]">NOREVA</Link>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/65 lg:mt-2 lg:block">Studio workspace</span>
          </div>
          <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-2 lg:px-4 lg:pt-5">
            {navigation.map(({ href, label, icon: Icon }) => {
              const active = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(href + "/");
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-3 px-4 py-3 text-sm transition-colors ${active ? "bg-ivory text-charcoal" : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory"}`}>
                  <Icon className="h-4 w-4" strokeWidth={1.6} /> {label}
                </Link>
              );
            })}
          </nav>
          <Link href="/" className="hidden items-center gap-2 border-t border-ivory/20 px-7 py-5 text-xs text-ivory/70 hover:text-ivory lg:flex">
            Storefront <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </aside>
        <main id="main-content" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-beige bg-ivory-light px-5 py-3 sm:px-8 lg:px-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-muted">
              {pathname.startsWith("/admin/customers") ? "Customer directory · Read only" : pathname.startsWith("/admin/orders") ? "Orders · Read only" : pathname === "/admin/products" ? "Product catalogue · Read only" : "Studio dashboard · Read only"}
            </p>
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-charcoal lg:hidden">
              Storefront <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">{children}</div>
        </main>
      </div>
  );
}
