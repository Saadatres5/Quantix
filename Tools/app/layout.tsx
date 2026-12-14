import type { Metadata } from "next";
import Script from "next/script";
import { freeTools } from "@/data/free-tools";
import "./globals.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");
const browserBetaCount = freeTools.filter((tool) => tool.status === "beta").length;
const websiteStructuredData = siteUrl
  ? {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": `${siteUrl}/#organization`,
          name: "QuantixTools",
          url: `${siteUrl}/`,
          description:
            "QuantixTools provides browser-based PDF tools, a curated AI tools directory and Islamic reference tools.",
          email: "hello@quantixtools.com",
          logo: {
            "@type": "ImageObject",
            url: `${siteUrl}/images/logo.svg`,
          },
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: "hello@quantixtools.com",
            url: `${siteUrl}/tools/contact/`,
            areaServed: "Worldwide",
            availableLanguage: "English",
          },
        },
        {
          "@type": "WebSite",
          "@id": `${siteUrl}/#website`,
          name: "QuantixTools",
          url: `${siteUrl}/`,
          description:
            "Free browser-based PDF tools to merge, split, convert and organize documents, an AI tools directory and Islamic reference tools.",
          inLanguage: "en",
          publisher: { "@id": `${siteUrl}/#organization` },
        },
      ],
    }
  : null;

export const metadata: Metadata = {
  title: {
    default: "Free PDF Tools, Conversion & OCR | QuantixTools",
    template: "%s | QuantixTools",
  },
  description: `Use free browser-based PDF tools to merge, split, convert PDF to Excel (XLSX) and organize documents. Try ${browserBetaCount} available tools, including OCR, and review results before use.`,
  applicationName: "QuantixTools",
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  alternates: siteUrl ? { canonical: "/" } : undefined,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Free PDF Tools, Conversion & OCR | QuantixTools",
    description: `Use free browser-based PDF tools to merge, split, convert PDF to Excel (XLSX) and organize documents. ${browserBetaCount} tools are available, including OCR.`,
    siteName: "QuantixTools",
    type: "website",
    locale: "en_US",
    url: "/",
    images: ["/images/logo.jpg"],
  },
  twitter: {
    card: "summary",
    title: "Free PDF Tools, Conversion & OCR | QuantixTools",
    description: `Use free browser-based PDF tools to merge, split, convert PDF to Excel (XLSX) and organize documents. ${browserBetaCount} tools are available, including OCR.`,
    images: ["/images/logo.jpg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <Script
          id="ms-clarity"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "zpshgs0c6h");`,
          }}
        />
      </head>
      <body>
        {websiteStructuredData && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(websiteStructuredData).replace(/</g, "\\u003c"),
            }}
          />
        )}
        {children}
      </body>
    </html>
  );
}
