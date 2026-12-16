import type { Metadata } from "next";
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
    default: "Free PDF Tools Online — No Upload, No Sign-Up | QuantixTools",
    template: "%s | QuantixTools",
  },
  description: `Merge, split and convert PDF to Word or Excel online free. ${browserBetaCount} private browser PDF tools — files are not uploaded, no sign-up or watermark. Includes OCR and metadata tools.`,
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
    title: "Free PDF Tools Online — No Upload, No Sign-Up | QuantixTools",
    description: `${browserBetaCount} free browser PDF tools to merge, split, convert and OCR documents without uploading files or signing up.`,
    siteName: "QuantixTools",
    type: "website",
    locale: "en_US",
    url: "/",
    images: ["/images/logo.jpg"],
  },
  twitter: {
    card: "summary",
    title: "Free PDF Tools Online — No Upload, No Sign-Up | QuantixTools",
    description: `${browserBetaCount} free browser PDF tools to merge, split, convert and OCR documents without uploading files or signing up.`,
    images: ["/images/logo.jpg"],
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
