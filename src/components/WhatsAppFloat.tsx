"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/config";

export function WhatsAppFloat() {
  return (
    <a
      href={buildWhatsAppUrl(
        "Hi NOREVA, I'd love to learn more about the current collection."
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NOREVA on WhatsApp (opens in a new tab)"
      className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-charcoal text-ivory shadow-xl ring-1 ring-ivory/20 transition-all duration-300 hover:scale-105 hover:bg-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal"
    >
      <MessageCircle className="h-5 w-5" strokeWidth={1.8} />
    </a>
  );
}

