import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a message to the QuantixTools team using the PDF tools contact form.",
  alternates: { canonical: `${siteUrl}/tools/contact` },
};

export default function ContactPage() {
  return (
    <main className="contact-page">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/tools" aria-label="QuantixTools PDF tools home">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="/tools/#tools">Free tools</Link>
            <Link href="/tools/#departments">For professionals</Link>
            <Link href="/tools/#how-it-works">How it works</Link>
          </nav>
          <details className="mobile-nav">
            <summary aria-label="Open navigation menu">Menu <span aria-hidden="true">⌄</span></summary>
            <nav aria-label="Mobile navigation">
              <Link href="/tools/#tools">Free tools</Link>
              <Link href="/tools/#departments">For professionals</Link>
              <Link href="/tools/#how-it-works">How it works</Link>
              <Link href="/tools/contact">Contact</Link>
            </nav>
          </details>
          <Link className="button button-dark header-cta" href="/tools">QuantixTools tools <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <section className="section-shell contact-content" aria-labelledby="contact-heading">
        <Link className="back-link" href="/tools">← QuantixTools PDF tools</Link>
        <div className="contact-intro">
          <p className="eyebrow">We’re happy to hear from you</p>
          <h1 id="contact-heading">Contact QuantixTools</h1>
          <p>Send a question, report a problem, or share feedback about the website and its PDF tools.</p>
        </div>
        <ContactForm />
      </section>

      <footer className="simple-footer">
        <div className="section-shell footer-bottom">
          <Link className="brand" href="/tools">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <span>Browser-side PDF tools · More tools are in development</span>
          <Link href="/tools/privacy">Privacy notice</Link>
          <Link href="/tools/#tools">Explore all free tools ↗</Link>
        </div>
      </footer>
    </main>
  );
}
