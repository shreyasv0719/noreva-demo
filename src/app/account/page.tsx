import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Heart, MapPin, UserRound } from "lucide-react";
import { getCurrentUserProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchAccountOrders } from "@/lib/account-orders";
import { AccountOrderHistory } from "@/components/AccountOrderViews";
import { AccountAddresses } from "@/components/AccountAddresses";

export const metadata: Metadata = { title: "Customer Account", robots: { index: false, follow: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Number((await searchParams).page ?? 1);
  let profile: Awaited<ReturnType<typeof getCurrentUserProfile>> = null;
  let profileUnavailable = !isSupabaseConfigured();
  if (!profileUnavailable) {
    try {
      profile = await getCurrentUserProfile();
    } catch {
      profileUnavailable = true;
    }
  }
  const orders = profile ? await fetchAccountOrders(page) : null;
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <header className="border-b border-beige pb-9">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">Client Atelier</p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">Your Account</h1>
        <p className="mt-3 max-w-xl text-sm text-muted">Your profile, saved pieces and order overview.</p>
      </header>
      {!profile && <div className="mt-5 border border-beige bg-stone/40 px-4 py-3 text-sm text-muted">
        {profileUnavailable ? "Account services are temporarily unavailable." : <>
          Account details are unavailable until you sign in. <Link href="/login" className="font-semibold underline">Go to login</Link>
        </>}
      </div>}
      <div className="mt-9 grid gap-8 lg:grid-cols-12">
        <nav aria-label="Account sections" className="self-start border border-beige bg-ivory-light p-5 lg:col-span-3">
          <a href="#profile" className="flex items-center gap-3 border-b border-beige py-3 text-sm font-medium"><UserRound className="h-4 w-4" /> Profile</a>
          <a href="#addresses" className="flex items-center gap-3 border-b border-beige py-3 text-sm font-medium"><MapPin className="h-4 w-4" /> Addresses</a>
          <a href="#orders" className="flex items-center gap-3 border-b border-beige py-3 text-sm font-medium"><ClipboardList className="h-4 w-4" /> Orders</a>
          <Link href="/wishlist" className="flex items-center gap-3 py-3 text-sm font-medium"><Heart className="h-4 w-4" /> Wishlist</Link>
        </nav>
        <div className="space-y-7 lg:col-span-9">
          <section id="profile" className="scroll-mt-28 border border-beige bg-ivory-light p-6 sm:p-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">01 / Personal Details</p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight">Profile Information</h2>
            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                ["Full name", profile?.full_name],
                ["Email address", profile?.email],
                ["Phone number", profile?.phone],
              ].map(([label, value]) => (
                <div key={label} className="border-t border-beige pt-3">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">{label}</dt>
                  <dd className="mt-1.5 break-words text-sm text-muted">{value || (profile ? "Not provided" : "Unavailable")}</dd>
                </div>
              ))}
            </dl>
          </section>
          {profile ? <AccountAddresses name={profile.full_name ?? ""} phone={profile.phone ?? ""} /> :
            <section id="addresses" className="scroll-mt-28 border border-beige bg-ivory-light p-6 sm:p-9">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">02 / Delivery</p>
              <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight">Saved Addresses</h2>
              <p className="mt-3 text-sm text-muted">{profileUnavailable ? "Address services are temporarily unavailable." : "Sign in to view saved addresses."}</p>
            </section>}
          <section id="orders" className="scroll-mt-28 border border-beige bg-ivory-light p-6 sm:p-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">03 / Order Archive</p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight">Order History</h2>
            {orders ? <AccountOrderHistory result={orders} /> : <p className="mt-5 text-sm text-muted">
              {profileUnavailable ? "Order history is temporarily unavailable." : "Sign in to view your orders."}
            </p>}
          </section>
        </div>
      </div>
    </div>
  );
}
