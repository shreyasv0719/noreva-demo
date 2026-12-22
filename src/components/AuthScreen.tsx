import Image from "next/image";
import { AuthForm } from "./AuthForm";

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 sm:px-8 lg:px-12 lg:pt-36">
      <div className="grid overflow-hidden border border-beige bg-ivory-light lg:grid-cols-12">
        <div className="relative hidden min-h-[640px] lg:col-span-6 lg:block">
          <Image src="/images/brand-story.jpg" alt="NOREVA editorial collection" fill sizes="50vw" className="object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-transparent to-transparent" />
          <div className="absolute bottom-0 p-9 text-ivory">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em]">NOREVA / Client Atelier</p>
            <p className="mt-3 font-serif text-4xl italic">Beyond the Ordinary.</p>
          </div>
        </div>
        <section className="flex items-center px-6 py-10 sm:px-12 sm:py-14 lg:col-span-6 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">Client Atelier</p>
            <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-5xl">
              {signup ? "Create account" : "Welcome back"}
            </h1>
            <p className="mb-7 mt-3 text-sm leading-relaxed text-muted">
              {signup ? "Create your NOREVA account for a more personal shopping experience." : "Log in to view your NOREVA profile and orders."}
            </p>
            <AuthForm mode={mode} />
          </div>
        </section>
      </div>
    </div>
  );
}
