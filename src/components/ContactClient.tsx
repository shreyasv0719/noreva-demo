"use client";

import React, { useState, useTransition } from "react";
import { ArrowUpRight, Check, Mail, MessageCircle } from "lucide-react";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/config";
import { contactEnquirySchema, contactTopics, type ContactEnquiry } from "@/lib/communications";
import { submitContactEnquiry } from "@/app/contact/actions";

export function ContactClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState<ContactEnquiry["subject"]>("Product Enquiry");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = contactEnquirySchema.safeParse({ name, email, subject, message });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your enquiry.");
      return;
    }
    setError("");
    startTransition(async () => {
      try {
        const result = await submitContactEnquiry(parsed.data);
        if (result.sent) setSubmitted(true);
        else setError(result.message);
      } catch {
        setError("The enquiry service is currently unavailable. Please try again later.");
      }
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-8 lg:px-12 lg:pt-40">
      <div className="border-b border-beige pb-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-muted">
          Client Care & Enquiries
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[-0.03em] sm:text-6xl">
          Contact NOREVA
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          Questions about sizing, styling, or a piece from Season 04? Reach out
          via our enquiry form or start a conversation on WhatsApp.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: Direct Channels */}
        <div className="space-y-8 lg:col-span-5">
          <div className="border border-beige bg-ivory-light p-7">
            <MessageCircle className="h-5 w-5 text-charcoal" />
            <h2 className="mt-4 font-display text-xl font-bold uppercase tracking-tight">
              WhatsApp Concierge
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Fastest way to enquire about sizing, availability, and collection
              details. Uses the configurable click-to-chat placeholder number.
            </p>
            <p className="mt-3 text-xs font-medium text-charcoal">
              {SITE_CONFIG.whatsappDisplay}
            </p>
            <a
              href={buildWhatsAppUrl(
                "Hi NOREVA, I have an enquiry about your collection."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 bg-charcoal px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-85"
            >
              Chat on WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="border border-beige bg-stone/40 p-7">
            <Mail className="h-5 w-5 text-charcoal" />
            <h2 className="mt-4 font-display text-xl font-bold uppercase tracking-tight">
              Studio Email (Placeholder)
            </h2>
            <p className="mt-2 text-sm text-muted">
              For concept inquiries and press previews:
            </p>
            <p className="mt-2 text-sm font-medium text-charcoal">
              {SITE_CONFIG.email}
            </p>
            <p className="mt-4 text-[10px] uppercase tracking-[0.16em] text-muted">
              Response times and addresses are placeholders for this demo.
            </p>
          </div>
        </div>

        {/* Right: Enquiry Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-charcoal bg-ivory-light p-8 sm:p-10">
              <div className="inline-flex h-10 w-10 items-center justify-center bg-charcoal text-ivory">
                <Check className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold uppercase">
                Enquiry sent
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Thank you, {name}. Your message has been sent to the NOREVA team.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName("");
                  setEmail("");
                  setMessage("");
                }}
                className="mt-6 border border-charcoal px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-charcoal hover:text-ivory"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-6 border border-beige bg-ivory-light p-7 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="mt-2 w-full border border-beige bg-ivory px-4 py-3 text-sm focus:border-charcoal focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="mt-2 w-full border border-beige bg-ivory px-4 py-3 text-sm focus:border-charcoal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal"
                >
                  Topic
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as ContactEnquiry["subject"])}
                  className="mt-2 w-full border border-beige bg-ivory px-4 py-3 text-sm focus:border-charcoal focus:outline-none"
                >
                  {contactTopics.map(topic => <option key={topic}>{topic}</option>)}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you're looking for..."
                  className="mt-2 w-full resize-y border border-beige bg-ivory px-4 py-3 text-sm focus:border-charcoal focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-terracotta">
                  {error}
                </p>
              )}

              <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={pending}
                  className="bg-charcoal px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory transition-opacity hover:opacity-85"
                >
                  {pending ? "Sending…" : "Send enquiry"}
                </button>
                <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
                  Your details will be sent to the NOREVA team.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

