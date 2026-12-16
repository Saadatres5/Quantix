import type { Metadata } from "next";
import Link from "next/link";
import { AiToolsDirectory } from "@/components/ai-tools-directory";
import { aiTools } from "@/data/ai-tools";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "Free AI Tools Directory — Free Tiers & Official Links",
  description:
    "Browse AI tools with free access for chat, coding, images, video, writing and research. Free tiers and limits change — check the official site before you rely on a listing.",
  alternates: { canonical: `${siteUrl}/ai-tools/` },
  openGraph: {
    title: "Free AI Tools Directory — Free Tiers & Official Links | QuantixTools",
    description:
      "Curated AI tools with free access, platform notes and official links. No affiliate links; free tiers can change.",
    url: `${siteUrl}/ai-tools/`,
    siteName: "QuantixTools",
    type: "website",
    images: [`${siteUrl}/images/logo.jpg`],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Tools Directory — Free Tiers & Official Links | QuantixTools",
    description:
      "Curated AI tools with free access, platform notes and official links. No affiliate links; free tiers can change.",
    images: [`${siteUrl}/images/logo.jpg`],
  },
};

export default function AiToolsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Free AI Tools Directory",
            description: "A curated directory of AI tools with free access and official website links.",
            url: `${siteUrl}/ai-tools/`,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: aiTools.length,
              itemListElement: aiTools.map((tool, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: tool.name,
                url: tool.officialUrl,
                description: tool.description,
              })),
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <main className="ai-tools-page">
        <header className="site-header">
          <div className="header-inner">
            <Link className="brand" href="/" aria-label="QuantixTools home">
              <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
              <span>Quantix<span className="brand-accent">Tools</span></span>
            </Link>
            <nav className="desktop-nav" aria-label="Main navigation">
              <Link href="/#tools">Free PDF tools</Link>
              <Link href="/ai-tools/">AI tools</Link>
              <Link href="/#departments">For professionals</Link>
              <Link href="/#how-it-works">How it works</Link>
            </nav>
            <details className="mobile-nav">
              <summary aria-label="Open navigation menu">Menu <span aria-hidden="true">⌄</span></summary>
              <nav aria-label="Mobile navigation">
                <Link href="/#tools">Free PDF tools</Link>
                <Link href="/ai-tools/">AI tools</Link>
                <Link href="/#departments">For professionals</Link>
                <Link href="/#how-it-works">How it works</Link>
                <Link href="/tools/contact/">Contact</Link>
              </nav>
            </details>
            <Link className="button button-dark header-cta" href="/#tools">Explore PDF tools <span aria-hidden="true">↗</span></Link>
          </div>
        </header>

        <section className="section-shell ai-tools-hero">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> Curated AI software directory</p>
            <h1>Free AI tools,<br /><span>all in one place.</span></h1>
            <p>
              Explore popular AI assistants and software for chat, coding, images, video, writing,
              audio, research and automation. Every listing links to the official website or download page.
            </p>
          </div>
          <div className="ai-tools-hero-card" aria-label="Directory highlights">
            <span>{aiTools.length}</span>
            <strong>curated AI tools</strong>
            <p>Official links · Free-tier notes · Platform details</p>
          </div>
        </section>

        <section className="section-shell ai-tools-content" aria-labelledby="ai-tools-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Choose your tool</p>
              <h2 id="ai-tools-heading">Browse the <span>AI directory.</span></h2>
            </div>
            <p className="section-intro">
              Search by tool name, feature or platform. Free access and credits may be limited and can change.
            </p>
          </div>
          <AiToolsDirectory />
        </section>

        <section className="ai-tools-note">
          <div className="section-shell">
            <p className="eyebrow">Before you download</p>
            <h2>Use official sources.</h2>
            <p>
              QuantixTools does not host these applications, collect payments, or use affiliate links in this
              directory. Some listings are limited free tiers, credits, or personal-use plans rather than unlimited
              free products, and terms change — follow the official link and check current pricing, account
              requirements, supported platforms, and privacy terms before relying on a listing.
            </p>
          </div>
        </section>
      </main>

      <footer className="simple-footer">
        <div className="section-shell footer-bottom">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <span>AI tools directory · Official links only</span>
          <Link href="/#tools">Explore free PDF tools ↗</Link>
          <Link href="/tools/contact/">Contact</Link>
          <Link href="/tools/privacy/">Privacy notice</Link>
        </div>
      </footer>
    </>
  );
}
