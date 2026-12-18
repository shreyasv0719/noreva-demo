/**
 * Central business configuration for NOREVA.
 * Replace placeholder values below with real brand details before deploying to production.
 */
export const SITE_CONFIG = {
  name: "NOREVA",
  tagline: "Beyond the Ordinary.",
  description:
    "Contemporary expression. Distinctive identity. A different perspective on everyday fashion and contemporary streetwear.",
  /**
   * Canonical production URL. Override via NEXT_PUBLIC_SITE_URL env var in Vercel.
   * Do NOT commit localhost as the production canonical domain.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://noreva-demo.vercel.app",
  /**
   * Placeholder WhatsApp click-to-chat number (digits only, with country code, no + or spaces).
   * Replace with the real brand business WhatsApp number before launch.
   */
  whatsappNumber: "15550199999",
  whatsappDisplay: "+1 (555) 019-9999 (Demo Placeholder)",
  email: "studio@noreva-demo.example",
  instagram: "https://instagram.com",
  tiktok: "https://tiktok.com",
  pinterest: "https://pinterest.com",
  currency: "USD",
  currencySymbol: "$",
  announcementText: "THE NEW COLLECTION IS HERE — DISCOVER NOREVA.",
  /**
   * Set via environment variable when ready for Google Search Console verification.
   */
  googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${SITE_CONFIG.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(productName: string, size?: string, color?: string): string {
  const details = [
    size ? `Size: ${size}` : null,
    color ? `Colour: ${color}` : null,
  ]
    .filter(Boolean)
    .join(", ");
  const suffix = details ? ` (${details})` : "";
  return buildWhatsAppUrl(
    `Hi NOREVA, I'm interested in the ${productName}${suffix}. Could you share more details?`
  );
}

