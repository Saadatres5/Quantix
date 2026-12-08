import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteRouteLink } from "@/components/site-route-link";
import { departments } from "@/data/departments";

type DepartmentPageProps = {
  params: Promise<{ department: string }>;
};

export function generateStaticParams() {
  return departments.map(({ slug }) => ({ department: slug }));
}

export async function generateMetadata({ params }: DepartmentPageProps): Promise<Metadata> {
  const { department: slug } = await params;
  const department = departments.find(({ slug: departmentSlug }) => departmentSlug === slug);

  if (!department) {
    return { title: "Workflow not found" };
  }

  return {
    title: department.name,
    description: `${department.description} Planned workflows include ${department.workflows.slice(0, 3).join(", ")}.`,
    alternates: { canonical: `https://quantixtools.com/tools/workflows/${department.slug}/` },
    robots: { index: false, follow: true },
    openGraph: {
      title: `${department.name} | QuantixTools`,
      description: `${department.description} Explore planned PDF workflows for ${department.shortName.toLowerCase()}.`,
      type: "website",
      url: `https://quantixtools.com/tools/workflows/${department.slug}/`,
      siteName: "QuantixTools",
      images: ["https://quantixtools.com/images/logo.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${department.name} | QuantixTools`,
      description: `${department.description} Explore planned PDF workflows for ${department.shortName.toLowerCase()}.`,
      images: ["https://quantixtools.com/images/logo.jpg"],
    },
  };
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const { department: slug } = await params;
  const department = departments.find(({ slug: departmentSlug }) => departmentSlug === slug);

  if (!department) {
    notFound();
  }

  return (
    <main className="department-page">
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
          <Link className="button button-dark header-cta" href="/#departments">Explore workflows <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <div className="section-shell department-detail">
        <Link className="back-link" href="/#departments">← All workflows</Link>
        <div className="department-hero">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> {department.audience}</p>
            <h1>{department.name}<br /><span>made more useful.</span></h1>
            <p className="department-lede">{department.description}</p>
            <span className="status-badge"><i /> Product preview · In development</span>
          </div>
          <div className={`department-hero-art ${department.accent}`}>
            <span className="detail-art-icon">{department.icon}</span>
            <div className="detail-paper"><span /><span /><span /><i /></div>
            <div className="detail-orbit">PDF <b>→</b> WORK</div>
            <span className="detail-number">{department.number}</span>
          </div>
        </div>

        <section className="workflow-list">
          <div className="workflow-heading">
            <div>
              <p className="eyebrow">Planned workflows</p>
              <h2>Made for the work<br /><span>you actually do.</span></h2>
            </div>
            <p>These are concepts on the product roadmap, not active processing tools. We’ll publish each one when it’s ready to handle documents reliably.</p>
          </div>
          <div className="workflow-cards">
            {department.workflows.map((workflow, index) => (
              <article className="workflow-card" key={workflow}>
                <span className="workflow-index">{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{workflow}</h3><p>Planned for this department</p></div>
                <span className="workflow-status">Coming later</span>
              </article>
            ))}
          </div>
        </section>

        <section className="department-principle">
          <span className="principle-symbol">✳</span>
          <div><p className="eyebrow">A product principle</p><h2>Accuracy before automation.</h2><p>Important information should be easy to review. If a value is unclear, the right next step is to flag it — never to quietly guess.</p></div>
        </section>
      </div>

      <footer className="simple-footer">
        <div className="section-shell footer-bottom">
          <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true"><span /><span /><span /></span><span>Quantix<span className="brand-accent">Tools</span></span></Link>
          <span>Early product preview · Workflows are in development</span>
          <Link href="/#departments">Explore all departments ↗</Link>
          <Link href="/tools/contact/">Contact</Link>
          <Link href="/tools/privacy/">Privacy notice</Link>
          <SiteRouteLink href="/islamic-tools/">Islamic tools</SiteRouteLink>
        </div>
      </footer>
    </main>
  );
}
