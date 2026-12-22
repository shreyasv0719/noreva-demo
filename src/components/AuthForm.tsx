"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type FieldErrors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const field = (id: string) => form.querySelector<HTMLInputElement>("#" + id)?.value ?? "";
    const next: FieldErrors = {};
    if (signup && field("name").trim().length < 2) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field("email").trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (field("password").length < 8) next.password = "Please enter at least 8 characters.";
    if (signup && field("confirm") !== field("password")) next.confirm = "Passwords must match.";
    setErrors(next);
    setNotice(Object.keys(next).length ? "" : "Form preview complete. Account access is not connected yet.");
  }

  const fields = [
    ...(signup ? [{ id: "name" as const, label: "Full name", type: "text", autoComplete: "name" }] : []),
    { id: "email" as const, label: "Email address", type: "email", autoComplete: "email" },
    { id: "password" as const, label: "Password", type: "password", autoComplete: signup ? "new-password" : "current-password" },
    ...(signup ? [{ id: "confirm" as const, label: "Confirm password", type: "password", autoComplete: "new-password" }] : []),
  ];

  return (
    <div>
      <button
        type="button"
        onClick={() => setNotice("Google sign-in is not connected yet. This is a design preview.")}
        className="flex w-full items-center justify-center gap-3 border border-charcoal/30 bg-ivory-light px-5 py-3.5 text-sm font-medium transition-colors hover:border-charcoal"
      >
        <span aria-hidden="true" className="font-display text-lg font-bold">G</span>
        Continue with Google
      </button>
      <div className="my-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        <span className="h-px flex-1 bg-beige" /> or email <span className="h-px flex-1 bg-beige" />
      </div>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {fields.map(({ id, label, type, autoComplete }) => (
          <div key={id}>
            <label htmlFor={id} className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal">
              {label}
            </label>
            <input
              id={id}
              type={type}
              autoComplete={autoComplete}
              required
              aria-invalid={Boolean(errors[id])}
              aria-describedby={errors[id] ? id + "-error" : undefined}
              className={`mt-2 w-full border bg-ivory-light px-4 py-3 text-sm focus:outline-2 focus:outline-offset-2 focus:outline-charcoal ${errors[id] ? "border-terracotta" : "border-beige"}`}
            />
            {errors[id] && <p id={id + "-error"} role="alert" className="mt-1.5 text-xs text-terracotta">{errors[id]}</p>}
          </div>
        ))}
        <button type="submit" className="flex w-full items-center justify-center gap-3 bg-charcoal px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-85">
          {signup ? "Create account" : "Log in"} <ArrowRight className="h-4 w-4" />
        </button>
      </form>
      {notice && <p role="status" className="mt-4 border border-beige bg-stone/40 p-3 text-sm text-muted">{notice}</p>}
      <p className="mt-6 text-sm text-muted">
        {signup ? "Already have an account? " : "New to NOREVA? "}
        <Link href={signup ? "/login" : "/signup"} className="font-semibold text-charcoal underline underline-offset-4">
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
      <p className="mt-3 text-xs text-muted">
        Design preview. Account services are not connected.{" "}
        <Link href="/account" className="underline underline-offset-4">View account layout</Link>
      </p>
    </div>
  );
}
