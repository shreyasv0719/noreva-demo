/**
 * Central business configuration for NOREVA.
 * Reads public values from environment variables with safe development placeholders.
 */
const whatsappDigits = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "15550199999"
).replace(/[^\d]/g, "");

export const SITE_CONFIG = {
  name: "NOREVA",
  tagline: "Beyond the Ordinary.",
  description:
    "Contemporary expression. Distinctive identity. A different perspective on everyday fashion and contemporary streetwear.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  whatsappNumber: whatsappDigits || "15550199999",
  whatsappDisplay: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
    ? `+${whatsappDigits}`
    : "+1 (555) 019-9999 (Placeholder)",
  email: "studio@noreva-demo.example",
  instagram: "https://instagram.com",
  tiktok: "https://tiktok.com",
  pinterest: "https://pinterest.com",
  currency: "INR",
  currencySymbol: "₹",
  announcementText: "THE NEW COLLECTION IS HERE — DISCOVER NOREVA.",
  googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${SITE_CONFIG.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(
  productName: string,
  size?: string,
  color?: string
): string {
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
