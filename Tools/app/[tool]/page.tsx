import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ToolProcessor } from "@/components/tool-processor";
import { SiteRouteLink } from "@/components/site-route-link";
import { freeToolCategories, freeTools } from "@/data/free-tools";
import { freeToolGuides } from "@/data/tool-guides";

type ToolPageProps = {
  params: Promise<{ tool: string }>;
};

export function generateStaticParams() {
  return freeTools.map(({ slug }) => ({ tool: slug }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = freeTools.find(({ slug: toolSlug }) => toolSlug === slug);

  return tool
    ? {
        title: tool.status === "beta" ? `${tool.name} Online Free — No Upload, No Sign-Up` : tool.name,
        description: tool.status === "beta"
          ? `${tool.description} Free online in your browser — files are not uploaded to QuantixTools, no sign-up or watermark. Review limits and output before use.`
          : `${tool.description} This PDF tool is planned and not available yet.`,
        keywords: tool.status === "beta"
          ? [`${tool.name.toLowerCase()} online free`, `${tool.name.toLowerCase()} no upload`, ...tool.keywords]
          : undefined,
        alternates: { canonical: `https://quantixtools.com/tools/${tool.slug}/` },
        robots: { index: tool.status === "beta", follow: true },
        openGraph: {
          title: `${tool.status === "beta" ? `${tool.name} Online Free — No Upload` : tool.name} | QuantixTools`,
          description: tool.status === "beta"
            ? `${tool.description} Free in your browser, no upload or sign-up. Review the result before use.`
            : `${tool.description} This tool is planned and not available yet.`,
          type: "website",
          url: `https://quantixtools.com/tools/${tool.slug}/`,
          images: ["https://quantixtools.com/images/logo.jpg"],
        },
        twitter: {
          card: "summary",
          title: `${tool.status === "beta" ? `${tool.name} Online Free — No Upload` : tool.name} | QuantixTools`,
          description: tool.status === "beta"
            ? `${tool.description} Free in your browser, no upload or sign-up.`
            : `${tool.description} This tool is planned and not available yet.`,
          images: ["https://quantixtools.com/images/logo.jpg"],
        },
      }
    : { title: "Tool not found" };
}

export default async function FreeToolPage({ params }: ToolPageProps) {
  const { tool: slug } = await params;
  const tool = freeTools.find(({ slug: toolSlug }) => toolSlug === slug);

  if (!tool) {
    notFound();
  }

  const category = freeToolCategories.find(({ slug }) => slug === tool.category);
  const guide = tool.status === "beta" ? freeToolGuides[tool.slug] : undefined;
  const relatedTools = freeTools
    .filter((item) => item.status === "beta" && item.category === tool.category && item.slug !== tool.slug)
    .slice(0, 3);
  const faqs = guide
    ? [
        {
          question: `How do I use ${tool.name} online?`,
          answer: guide.steps.join(" "),
        },
        {
          question: `What output does ${tool.name} create?`,
          answer: guide.result,
        },
        {
          question: `Can I use ${tool.name} for free without installing software?`,
          answer: `Yes. This browser-side ${tool.name} beta runs in your browser, with no account required.`,
        },
        {
          question: `Does ${tool.name} upload my PDF?`,
          answer: "The selected PDF is processed in your browser and is not uploaded to QuantixTools. OCR tools may download their English OCR engine and language data from jsDelivr.",
        },
        {
          question: `What are the file and page limits for ${tool.name}?`,
          answer: guide.limitations,
        },
      ]
    : [];

  return (
    <>
    {faqs.length > 0 && (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: faq.answer },
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
    )}
    <main className="tool-detail-page">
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
              <SiteRouteLink href="/islamic-tools/">Islamic tools</SiteRouteLink>
              <Link href="/#faq">FAQs</Link>
            </nav>
          </details>
          <Link className="button button-dark header-cta" href="/#tools">Browse free tools <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <div className="section-shell tool-detail-content">
        <Link className="back-link" href="/#tools">← All free PDF tools</Link>
        <section className="tool-detail-hero">
          <span className="tool-detail-icon">{category?.icon ?? "▤"}</span>
          <p className="eyebrow">{category?.name ?? "Free PDF tools"}</p>
          <h1>{tool.status === "beta" ? `${tool.name} online — free, in your browser` : tool.name}</h1>
          <p className="tool-detail-description">{tool.description}</p>
          <span className="status-badge"><i /> {tool.status === "beta" ? "Browser beta · Local processing" : "Planned free tool · In development"}</span>
        </section>

        <ToolProcessor slug={tool.slug} />

        {guide && (
          <section className="tool-guide" aria-labelledby="tool-guide-heading">
            <p className="eyebrow">Practical guide</p>
            <h2 id="tool-guide-heading">Using {tool.name}</h2>
            <div className="tool-guide-steps">
              <h3>How to use it</h3>
              <ol>
                {guide.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </div>
            <div className="tool-guide-details">
              <section>
                <h3>What you’ll get</h3>
                <p>{guide.result}</p>
              </section>
              <section>
                <h3>Limits and accuracy</h3>
                <p>{guide.limitations}</p>
              </section>
            </div>
          </section>
        )}

        {faqs.length > 0 && (
          <section className="related-tools tool-faq" aria-labelledby="tool-faq-heading">
            <p className="eyebrow">Questions about {tool.name}</p>
            <h2 id="tool-faq-heading">Frequently asked questions</h2>
            <div className="faq-list">
              {faqs.map((faq) => (
                <details className="faq-item" key={faq.question}>
                  <summary>{faq.question}<span aria-hidden="true">+</span></summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {relatedTools.length > 0 && (
          <section className="related-tools">
            <p className="eyebrow">More in {category?.name.toLowerCase()}</p>
            <div className="related-tool-links">
              {relatedTools.map((relatedTool) => (
                <Link href={`/tools/${relatedTool.slug}/`} key={relatedTool.slug}>
                  {relatedTool.name} <span aria-hidden="true">↗</span>
                </Link>
              ))}
              <Link href="/#tools">Browse all PDF tools <span aria-hidden="true">↗</span></Link>
            </div>
          </section>
        )}
        <section className="related-tools">
          <p className="eyebrow">More from QuantixTools</p>
          <div className="related-tool-links">
            <SiteRouteLink href="/zakat-calculator/">Zakat calculator <span aria-hidden="true">↗</span></SiteRouteLink>
            <SiteRouteLink href="/halal-food-checker/">Halal food checker <span aria-hidden="true">↗</span></SiteRouteLink>
          </div>
        </section>
      </div>

      <footer className="simple-footer">
        <div className="section-shell footer-bottom">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <span>Browser-side PDF tools · More tools are in development</span>
          <Link href="/#tools">Explore all free tools ↗</Link>
          <Link href="/tools/contact/">Contact</Link>
          <Link href="/tools/privacy/">Privacy notice</Link>
        </div>
      </footer>
    </main>
    </>
  );
}
