import type { Metadata } from "next";
import Link from "next/link";
import { SiteRouteLink } from "@/components/site-route-link";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "Privacy — PDF Tools Data Handling",
  description: "How QuantixTools PDF tools handle PDF files, contact form messages, and third-party services.",
  alternates: { canonical: `${siteUrl}/tools/privacy/` },
  openGraph: {
    title: "Privacy and Data Handling | QuantixTools",
    description: "Learn how QuantixTools PDF tools process documents and contact messages.",
    url: `${siteUrl}/tools/privacy/`,
    siteName: "QuantixTools",
    type: "website",
    images: [`${siteUrl}/images/logo.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy and Data Handling | QuantixTools",
    description: "Learn how QuantixTools PDF tools process documents and contact messages.",
    images: [`${siteUrl}/images/logo.jpg`],
  },
};

export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="QuantixTools PDF tools home">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="/#tools">Free tools</Link>
            <Link href="/#departments">For professionals</Link>
            <Link href="/#how-it-works">How it works</Link>
            <SiteRouteLink href="/islamic-tools/">Islamic tools</SiteRouteLink>
          </nav>
          <details className="mobile-nav">
            <summary aria-label="Open navigation menu">Menu <span aria-hidden="true">⌄</span></summary>
            <nav aria-label="Mobile navigation">
              <Link href="/#tools">Free tools</Link>
              <Link href="/#departments">For professionals</Link>
              <Link href="/#how-it-works">How it works</Link>
              <Link href="/tools/contact/">Contact</Link>
              <SiteRouteLink href="/islamic-tools/">Islamic tools</SiteRouteLink>
            </nav>
          </details>
          <Link className="button button-dark header-cta" href="/">QuantixTools tools <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <article className="section-shell privacy-content">
        <Link className="back-link" href="/">← QuantixTools PDF tools</Link>
        <p className="eyebrow">Privacy in plain English</p>
        <h1>Privacy notice</h1>
        <p className="privacy-updated">This notice describes the current QuantixTools PDF website and its contact form.</p>

        <section>
          <h2>PDF files</h2>
          <p>
            The available PDF tools process selected documents in your browser; the tools do not upload the PDF
            contents to QuantixTools. OCR features may download their worker and language files from jsDelivr. That
            request is separate from your document, and the provider may receive ordinary connection information
            such as your IP address.
          </p>
        </section>

        <section>
          <h2>Contact form</h2>
          <p>
            If you send a message, the name, reply email, subject, and message you enter are sent to Formspree
            for processing and delivery. Formspree may also process technical information such as your IP address
            for security and service operation. Read the{" "}
            <a href="https://formspree.io/legal/privacy-policy/" target="_blank" rel="noreferrer">
              Formspree Privacy Policy
            </a>{" "}
            for details about its handling, storage, and processing locations. Avoid including passwords, payment
            details, or sensitive document contents in a message.
          </p>
        </section>

        <section>
          <h2>Advertising and analytics</h2>
          <p>
            The QuantixTools PDF application currently has no advertising or analytics integration. If these services are
            added, this notice and any required consent controls will be updated before they are enabled.
          </p>
        </section>

        <p className="privacy-contact-link">
          Questions about this notice? <Link href="/tools/contact/">Use the contact form</Link>.
        </p>
      </article>

      <footer className="simple-footer">
        <div className="section-shell footer-bottom">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <span>Browser-side PDF tools · More tools are in development</span>
          <Link href="/tools/contact/">Contact</Link>
          <Link href="/#tools">Explore all free tools ↗</Link>
          <SiteRouteLink href="/islamic-tools/">Islamic tools</SiteRouteLink>
        </div>
      </footer>
    </main>
  );
}
