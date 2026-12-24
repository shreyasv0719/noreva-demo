
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type FieldErrors = Partial<
  Record<"name" | "email" | "password" | "confirm", string>
>;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirm") || "");

    const next: FieldErrors = {};

    if (signup && name.length < 2) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Please enter a valid email address.";
    }
    if (password.length < 8) {
      next.password = "Please enter at least 8 characters.";
    }
    if (signup && confirm !== password) {
      next.confirm = "Passwords must match.";
    }

    setErrors(next);
    setNotice("");
    if (Object.keys(next).length) return;

    const supabase = createClient();
    if (!supabase) {
      setNotice("Account services are currently unavailable. Please try again later.");
      return;
    }

    setLoading(true);

    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
          },
        });

        if (error) throw error;

        if (data.session) {
          router.push("/account");
          router.refresh();
        } else {
          setNotice("Account created. Please check your email to confirm your address before logging in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/account");
        router.refresh();
      }
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    if (loading) return;

    const supabase = createClient();
    if (!supabase) {
      setNotice("Account services are currently unavailable. Please try again later.");
      return;
    }

    setLoading(true);
    setNotice("");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });

    if (error) {
      setNotice(error.message);
      setLoading(false);
    }
  }

  const fields = [
    ...(signup
      ? [{ id: "name", label: "Full name", type: "text", autoComplete: "name" }]
      : []),
    { id: "email", label: "Email address", type: "email", autoComplete: "email" },
    {
      id: "password",
      label: "Password",
      type: "password",
      autoComplete: signup ? "new-password" : "current-password",
    },
    ...(signup
      ? [{ id: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" }]
      : []),
  ];

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleSignIn}
        className="flex w-full items-center justify-center gap-3 border border-charcoal/30 bg-ivory-light px-5 py-3.5 text-sm font-medium transition-colors hover:border-charcoal disabled:opacity-50"
      >
        <span aria-hidden="true" className="font-display text-lg font-bold">G</span>
        Continue with Google
      </button>

      <div className="my-6 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
        <span className="h-px flex-1 bg-beige" /> or email
        <span className="h-px flex-1 bg-beige" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {fields.map(({ id, label, type, autoComplete }) => (
          <div key={id}>
            <label htmlFor={id} className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal">
              {label}
            </label>
            <input
              id={id}
              name={id}
              type={type}
              autoComplete={autoComplete}
              required
              disabled={loading}
              aria-invalid={Boolean(errors[id as keyof FieldErrors])}
              aria-describedby={errors[id as keyof FieldErrors] ? `${id}-error` : undefined}
              className={`mt-2 w-full border bg-ivory-light px-4 py-3 text-sm focus:outline-2 focus:outline-offset-2 focus:outline-charcoal ${errors[id as keyof FieldErrors] ? "border-terracotta" : "border-beige"
                }`}
            />
            {errors[id as keyof FieldErrors] && (
              <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-terracotta">
                {errors[id as keyof FieldErrors]}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 bg-charcoal px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          {loading ? "Please wait..." : signup ? "Create account" : "Log in"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      {notice && (
        <p role="status" className="mt-4 border border-beige bg-stone/40 p-3 text-sm text-muted">
          {notice}
        </p>
      )}

      <p className="mt-6 text-sm text-muted">
        {signup ? "Already have an account? " : "New to NOREVA? "}
        <Link href={signup ? "/login" : "/signup"} className="font-semibold text-charcoal underline underline-offset-4">
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>

      <p className="mt-3 text-xs text-muted">
        <Link href="/account" className="underline underline-offset-4">
          View account layout
        </Link>
      </p>
    </div>
  );
}
