import type { Metadata } from "next";
import { freeTools } from "@/data/free-tools";
import "./globals.css";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");
const browserBetaCount = freeTools.filter((tool) => tool.status === "beta").length;
const plannedToolCount = freeTools.length - browserBetaCount;
const websiteStructuredData = siteUrl
  ? {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "QuantixTools",
      url: `${siteUrl}/tools/`,
      description: `${browserBetaCount} browser-side PDF tools, including PDF to Excel with optional OCR. ${plannedToolCount} more PDF utilities and professional workflows are planned.`,
      inLanguage: "en",
    }
  : null;

export const metadata: Metadata = {
  title: {
    default: "Free PDF Tools, Conversion & OCR | QuantixTools",
    template: "%s | QuantixTools",
  },
  description: `Try ${browserBetaCount} browser-side PDF tool betas, including PDF to Excel with optional OCR. Explore ${plannedToolCount} more planned tools; review results for accuracy.`,
  applicationName: "QuantixTools",
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  alternates: siteUrl ? { canonical: "/tools/" } : undefined,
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
    description: `Try ${browserBetaCount} browser-side PDF tools, including PDF to Excel with optional OCR. ${plannedToolCount} more PDF tools are in development.`,
    siteName: "QuantixTools",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Free PDF Tools, Conversion & OCR | QuantixTools",
    description: `Try ${browserBetaCount} browser-side PDF tools, including PDF to Excel with optional OCR. ${plannedToolCount} more PDF tools are in development.`,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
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
