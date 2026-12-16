import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { SiteRouteLink } from "@/components/site-route-link";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "Contact QuantixTools — PDF Tools Support",
  description: "Send a message to the QuantixTools team using the PDF tools contact form.",
  alternates: { canonical: `${siteUrl}/tools/contact/` },
  openGraph: {
    title: "Contact QuantixTools Support | QuantixTools",
    description: "Send a question or share feedback about QuantixTools PDF tools.",
    url: `${siteUrl}/tools/contact/`,
    siteName: "QuantixTools",
    type: "website",
    images: [`${siteUrl}/images/logo.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact QuantixTools Support | QuantixTools",
    description: "Send a question or share feedback about QuantixTools PDF tools.",
    images: [`${siteUrl}/images/logo.jpg`],
  },
};

export default function ContactPage() {
  return (
    <main className="contact-page">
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

      <section className="section-shell contact-content" aria-labelledby="contact-heading">
        <Link className="back-link" href="/">← QuantixTools PDF tools</Link>
        <div className="contact-intro">
          <p className="eyebrow">We’re happy to hear from you</p>
          <h1 id="contact-heading">Contact QuantixTools</h1>
          <p>Send a question, report a problem, or share feedback about the website and its PDF tools.</p>
        </div>
        <h2>Send us a message</h2>
        <ContactForm />
      </section>

      <footer className="simple-footer">
        <div className="section-shell footer-bottom">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <span>Browser-side PDF tools · More tools are in development</span>
          <Link href="/tools/privacy/">Privacy notice</Link>
          <Link href="/#tools">Explore all free tools ↗</Link>
          <SiteRouteLink href="/islamic-tools/">Islamic tools</SiteRouteLink>
        </div>
      </footer>
    </main>
  );
}
