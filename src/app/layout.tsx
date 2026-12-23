import type { Metadata } from "next";
import "./fonts/fonts.css";
import "./globals.css";
import { fetchCatalogCategories } from "@/lib/catalog";
import { StorefrontFrame } from "@/components/StorefrontFrame";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { SITE_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — Contemporary Fashion & Streetwear`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    "NOREVA",
    "contemporary fashion",
    "editorial streetwear",
    "minimalist outerwear",
    "luxury essentials",
    "fashion lookbook",
  ],
  openGraph: {
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/hero-campaign.jpg",
        width: 1600,
        height: 900,
        alt: "NOREVA — Contemporary fashion editorial campaign",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    images: ["/images/hero-campaign.jpg"],
  },
  ...(SITE_CONFIG.googleSiteVerification
    ? {
        verification: {
          google: SITE_CONFIG.googleSiteVerification,
        },
      }
    : {}),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    image: `${SITE_CONFIG.url}/images/hero-campaign.jpg`,
    description: SITE_CONFIG.description,
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_CONFIG.url}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const categories = await fetchCatalogCategories();

  return (
    <html lang="en">
      <body className="min-h-screen bg-ivory text-charcoal antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
        <StorefrontFrame header={<Header categories={categories} />} footer={<Footer categories={categories} />} floating={<WhatsAppFloat />}>
            {children}
        </StorefrontFrame>
      </body>
    </html>
  );
}
