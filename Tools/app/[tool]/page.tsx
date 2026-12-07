import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ToolProcessor } from "@/components/tool-processor";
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
        title: tool.name,
        description: tool.status === "beta"
          ? `${tool.description} Try the browser-side beta and review the result before use.`
          : `${tool.description} This PDF tool is in the QuantixTools product preview.`,
        alternates: { canonical: `https://quantixtools.com/tools/${tool.slug}/` },
        robots: { index: tool.status === "beta", follow: true },
        openGraph: {
          title: `${tool.name} | QuantixTools`,
          description: tool.status === "beta"
            ? `${tool.description} Browser-side beta; review the result before use.`
            : `${tool.description} This tool is planned and not available yet.`,
          type: "website",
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
    .filter((item) => item.category === tool.category && item.slug !== tool.slug)
    .slice(0, 3);

  return (
    <main className="tool-detail-page">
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
              <Link href="/tools/#faq">FAQs</Link>
            </nav>
          </details>
          <Link className="button button-dark header-cta" href="/tools/#tools">Browse free tools <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <div className="section-shell tool-detail-content">
        <Link className="back-link" href="/tools/#tools">← All free PDF tools</Link>
        <section className="tool-detail-hero">
          <span className="tool-detail-icon">{category?.icon ?? "▤"}</span>
          <p className="eyebrow">{category?.name ?? "Free PDF tools"}</p>
          <h1>{tool.name}</h1>
          <p className="tool-detail-description">{tool.description}</p>
          <span className="status-badge"><i /> {tool.status === "beta" ? "Browser beta · Local processing" : "Planned free tool · In development"}</span>
        </section>

        <ToolProcessor slug={tool.slug} />

        {guide && (
          <section className="tool-guide" aria-labelledby="tool-guide-heading">
            <p className="eyebrow">Practical guide</p>
            <h2 id="tool-guide-heading">Using {tool.name.toLowerCase()}</h2>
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

        {relatedTools.length > 0 && (
          <section className="related-tools">
            <p className="eyebrow">More in {category?.name.toLowerCase()}</p>
            <div className="related-tool-links">
              {relatedTools.map((relatedTool) => (
                <Link href={`/tools/${relatedTool.slug}`} key={relatedTool.slug}>
                  {relatedTool.name} <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="simple-footer">
        <div className="section-shell footer-bottom">
          <Link className="brand" href="/tools">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <span>Browser-side PDF tools · More tools are in development</span>
          <Link href="/tools/#tools">Explore all free tools ↗</Link>
          <Link href="/tools/contact">Contact</Link>
          <Link href="/tools/privacy">Privacy notice</Link>
        </div>
      </footer>
    </main>
  );
}
