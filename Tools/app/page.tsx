import Link from "next/link";
import { ToolFinder } from "@/components/tool-finder";
import { FreeToolsCatalog } from "@/components/free-tools-catalog";
import { SiteRouteLink } from "@/components/site-route-link";
import { freeTools } from "@/data/free-tools";
import { departments } from "@/data/departments";

const steps = [
  { number: "01", title: "Choose a workflow", text: "Start with a simple PDF task or choose a workflow made for your work." },
  { number: "02", title: "Add your document", text: "See what each tool supports and how your document will be processed." },
  { number: "03", title: "Review your result", text: "Check extracted information before using it in your work." },
];

const browserBetaCount = freeTools.filter((tool) => tool.status === "beta").length;
const plannedToolCount = freeTools.length - browserBetaCount;
const availableTools = freeTools.filter((tool) => tool.status === "beta");

const faqs = [
  {
    question: "How do I convert PDF to ESX or Excel?",
    answer: "If you meant PDF to Excel, use the free PDF to Excel tool to create an XLSX spreadsheet. ESX is not a standard PDF conversion output; QuantixTools exports editable spreadsheet data as XLSX.",
  },
  {
    question: "Can I convert PDF to XLSX for free?",
    answer: "Yes. Open the PDF to Excel browser beta, choose a PDF with selectable text or enable English OCR for a scanned PDF, then download the generated XLSX workbook.",
  },
  {
    question: "Are QuantixTools PDF tools available?",
    answer: `${browserBetaCount} browser-side PDF tools are available for testing. The other ${plannedToolCount} PDF tools and professional workflows are still in development.`,
  },
  {
    question: "Will the basic PDF tools be free?",
    answer: "The plan is to offer genuinely useful everyday PDF tools for free, with paid options for more advanced professional workflows.",
  },
  {
    question: "Are my documents processed privately?",
    answer: "Current PDF tools process documents in your browser. Optional OCR downloads its English engine and language data from jsDelivr, but does not upload your PDF.",
  },
  {
    question: "Which professional workflows are planned?",
    answer: "The roadmap includes workflows for accounting, HR, construction, students, legal teams, businesses and privacy-conscious PDF users.",
  },
  {
    question: "Where can I find the Zakat calculator and Halal food checker?",
    answer: "QuantixTools also offers Islamic reference tools, including a Zakat calculator and a searchable Halal E-number checker.",
  },
];

function ArrowIcon() {
  return <span aria-hidden="true">↗</span>;
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebPage",
                "@id": "https://quantixtools.com/#webpage",
                url: "https://quantixtools.com/",
                name: "Free PDF Tools, Conversion & OCR | QuantixTools",
                isPartOf: { "@id": "https://quantixtools.com/#website" },
                about: { "@id": "https://quantixtools.com/#organization" },
                mainEntity: { "@id": "https://quantixtools.com/#pdf-tools-service" },
              },
              {
                "@type": "Service",
                "@id": "https://quantixtools.com/#pdf-tools-service",
                name: "Free browser-based PDF tools",
                serviceType: "PDF document processing",
                description: `${browserBetaCount} PDF tools are currently available in browser-side beta; additional tools are in development.`,
                provider: { "@id": "https://quantixtools.com/#organization" },
                areaServed: "Worldwide",
                availableChannel: {
                  "@type": "ServiceChannel",
                  serviceUrl: "https://quantixtools.com/",
                },
                hasOfferCatalog: {
                  "@type": "OfferCatalog",
                  name: "PDF tools currently available in beta",
                  itemListElement: availableTools.map((tool, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    item: {
                      "@type": "Service",
                      name: tool.name,
                      description: tool.description,
                      url: `https://quantixtools.com/tools/${tool.slug}/`,
                      provider: { "@id": "https://quantixtools.com/#organization" },
                    },
                  })),
                },
              },
              {
                "@type": "FAQPage",
                "@id": "https://quantixtools.com/#faq",
                mainEntity: faqs.map((faq) => ({
                  "@type": "Question",
                  name: faq.question,
                  acceptedAnswer: { "@type": "Answer", text: faq.answer },
                })),
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="QuantixTools PDF tools home">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>Quantix<span className="brand-accent">Tools</span></span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#tools">Free tools</a>
            <Link href="/ai-tools/">AI tools</Link>
            <a href="#departments">For professionals</a>
            <a href="#how-it-works">How it works</a>
            <a href="#islamic-tools">Islamic tools</a>
          </nav>
          <details className="mobile-nav">
            <summary aria-label="Open navigation menu">Menu <span aria-hidden="true">⌄</span></summary>
            <nav aria-label="Mobile navigation">
              <a href="#tools">Free tools</a>
              <Link href="/ai-tools/">AI tools</Link>
              <a href="#departments">For professionals</a>
              <a href="#how-it-works">How it works</a>
              <a href="#islamic-tools">Islamic tools</a>
              <a href="#faq">FAQs</a>
            </nav>
          </details>
          <div className="header-actions">
            <span className="preview-label">Early preview</span>
            <a className="button button-dark header-cta" href="#departments">
              Explore workflows <ArrowIcon />
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero section-shell">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> PDF tools, with a little more thought</p>
            <h1>Free PDF tools.<br /><span>A smarter</span> workflow.</h1>
            <p className="hero-description">
              Merge, split, convert PDF to Excel or XLSX, and organize PDFs in your browser. Explore everyday tools on the roadmap and workflows shaped around real work.
            </p>
            <ToolFinder />
            <div className="hero-footnote">
              <span className="sparkle" aria-hidden="true">✳</span>
              {browserBetaCount} browser-side PDF tools · More are in development
            </div>
          </div>
          <div className="hero-art" aria-label="Illustration preview of document workflows">
            <div className="art-glow" />
            <div className="paper paper-back">
              <div className="paper-topline"><span /> <span /></div>
              <div className="paper-chart">
                <i /><i /><i /><i /><i /><i /><i />
              </div>
              <div className="paper-lines"><i /><i /><i /></div>
            </div>
            <div className="paper paper-front">
              <div className="document-icon"><span>PDF</span></div>
              <div className="paper-heading">Your documents,<br />working smarter.</div>
              <div className="paper-lines"><i /><i /><i /><i /></div>
              <div className="paper-pill"><span /> Workflow preview</div>
            </div>
            <div className="flow-chip chip-top"><span className="chip-icon mint">↗</span><span><b>PDF to spreadsheet</b><small>Structured data</small></span></div>
            <div className="flow-chip chip-bottom"><span className="chip-icon lilac">✳</span><span><b>Made for real work</b><small>Not just file conversion</small></span></div>
            <div className="art-note">A clearer way through paperwork <span>✦</span></div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Product principles">
          <div className="trust-inner">
            <span>PDFs made more useful</span>
            <i />
            <span>Simple tools for everyone</span>
            <i />
            <span>Thoughtful workflows for work</span>
            <i />
            <span>Privacy, made transparent</span>
          </div>
        </section>

        <section className="section-shell section-block" id="tools">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Good tools. No fuss.</p>
              <h2>Everyday PDF tools.<br /><span>All in one place.</span></h2>
            </div>
            <p className="section-intro">{freeTools.length} free PDF tools across six categories. {browserBetaCount} browser-side tools are available now; {plannedToolCount} are still in development.</p>
          </div>
          <FreeToolsCatalog />
        </section>

        <section className="section-shell section-block ai-directory-promo">
          <div>
            <p className="eyebrow">More useful software</p>
            <h2>Find free AI tools.<br /><span>Go straight to the source.</span></h2>
            <p>Browse curated AI assistants and software for chat, coding, images, video, writing, audio and research.</p>
            <Link className="button button-dark" href="/ai-tools/">Browse AI tools <ArrowIcon /></Link>
          </div>
          <div className="ai-directory-promo-grid" aria-hidden="true">
            <span>Chat</span><span>Code</span><span>Image</span><span>Video</span>
            <span>Write</span><span>Audio</span><span>Research</span><span>Local AI</span>
          </div>
        </section>

        <section className="section-shell section-block islamic-tools-section" id="islamic-tools">
          <div className="section-heading">
            <div>
              <p className="eyebrow">More from QuantixTools</p>
              <h2>Islamic reference<br /><span>tools, in one place.</span></h2>
            </div>
            <p className="section-intro">The PDF dashboard is the main home for QuantixTools. The original Islamic tools remain available, with clear limits and sources for their informational guidance.</p>
          </div>
          <div className="islamic-tool-links">
            <article>
              <h3>Free Zakat calculator</h3>
              <p>Estimate Zakat on savings, gold, crypto, stocks and business assets. The calculator is an educational aid, not a personal ruling.</p>
              <SiteRouteLink href="/zakat-calculator/">Open the Zakat calculator <ArrowIcon /></SiteRouteLink>
            </article>
            <article>
              <h3>Halal food E-number checker</h3>
              <p>Search food additives and review their listed status, notes and sources. Classification can depend on the ingredient source and scholarly guidance.</p>
              <SiteRouteLink href="/halal-food-checker/">Open the Halal checker <ArrowIcon /></SiteRouteLink>
            </article>
            <article>
              <h3>Islamic tools home</h3>
              <p>Browse the Zakat guides, food-additive references and available language options.</p>
              <SiteRouteLink href="/islamic-tools/">Explore Islamic tools <ArrowIcon /></SiteRouteLink>
            </article>
          </div>
        </section>

        <section className="departments-section" id="departments">
          <div className="section-shell section-block">
            <div className="section-heading">
              <div>
                <p className="eyebrow">More than a quick conversion</p>
                <h2>Workflows that<br /><span>get your work.</span></h2>
              </div>
              <p className="section-intro">PDFs show up differently in every job. QuantixTools offers practical browser-based document workflows.</p>
            </div>
            <div className="department-grid">
              {departments.map((department) => (
                <Link
                  className="department-card"
                  href={`/tools/workflows/${department.slug}/`}
                  key={department.slug}
                >
                  <div className="department-card-heading">
                    <span className={`department-icon ${department.accent}`}>{department.icon}</span>
                    <span className="department-number">{department.number}</span>
                  </div>
                  <h3>{department.name}</h3>
                  <p>{department.description}</p>
                  <span className="department-link">Explore the workflow <ArrowIcon /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section-shell section-block process-section" id="how-it-works">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Clear from the first click</p>
              <h2>Less document busywork.<br /><span>More getting-things-done.</span></h2>
            </div>
            <p className="section-intro">A good tool should make the next step obvious — and let you stay in control of your documents.</p>
          </div>
          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="privacy-section">
          <div className="section-shell privacy-inner">
            <div className="privacy-symbol" aria-hidden="true"><span>⌑</span><i /></div>
            <div className="privacy-copy">
              <p className="eyebrow">Privacy should be plain English</p>
              <h2>Your files are yours.<br /><span>So is the choice.</span></h2>
              <p>Every tool should tell you where your document is processed, what happens to it, and when it is deleted. We’ll make those details clear before a file is ever added.</p>
            </div>
            <div className="privacy-points">
              <div><span>01</span><p>Clear processing details</p><b>↗</b></div>
              <div><span>02</span><p>Thoughtful file handling</p><b>↗</b></div>
              <div><span>03</span><p>No guessing about privacy</p><b>↗</b></div>
            </div>
          </div>
        </section>

        <section className="section-shell faq-section section-block" id="faq">
          <div className="faq-intro">
            <p className="eyebrow">A few good questions</p>
            <h2>Before we<br /><span>get started.</span></h2>
            <p>QuantixTools PDF tools are designed for privacy and practical use.</p>
          </div>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}<span aria-hidden="true">+</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="closing-cta">
          <div className="section-shell closing-inner">
            <div>
              <p className="eyebrow">A better workflow starts here</p>
              <h2>Make more of<br />every document.</h2>
            </div>
            <a className="button button-light" href="#departments">Find your workflow <ArrowIcon /></a>
            <span className="closing-decoration" aria-hidden="true">✳</span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="section-shell footer-main">
          <div className="footer-brand">
            <Link className="brand brand-light" href="/">
              <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
              <span>Quantix<span className="brand-accent">Tools</span></span>
            </Link>
            <p>Every PDF. A smarter workflow.<br />A product in the making.</p>
          </div>
          <div className="footer-links">
            <div><h3>Explore</h3><a href="#tools">Free PDF tools</a><Link href="/ai-tools/">AI tools directory</Link><a href="#departments">Professional workflows</a><a href="#how-it-works">How it works</a></div>
            <div><h3>Departments</h3>{departments.slice(0, 4).map((department) => <Link href={`/tools/workflows/${department.slug}/`} key={department.slug}>{department.shortName}</Link>)}</div>
            <div><h3>More departments</h3>{departments.slice(4).map((department) => <Link href={`/tools/workflows/${department.slug}/`} key={department.slug}>{department.shortName}</Link>)}</div>
            <div>
              <h3>About & support</h3>
              <SiteRouteLink href="/about/">About QuantixTools</SiteRouteLink>
              <Link href="/tools/contact/">Contact</Link>
              <a href="mailto:hello@quantixtools.com">hello@quantixtools.com</a>
              <Link href="/tools/privacy/">Privacy notice</Link>
              <SiteRouteLink href="/terms/">Terms of use</SiteRouteLink>
              <SiteRouteLink href="/islamic-tools/">Islamic tools home</SiteRouteLink>
            </div>
          </div>
        </div>
        <div className="section-shell footer-bottom">
          <span>© {new Date().getFullYear()} QuantixTools · Free PDF Tools</span>
          <a href="#faq">Questions? Read the FAQs</a>
          <span>Built for documents, designed for people.</span>
        </div>
      </footer>
    </>
  );
}
