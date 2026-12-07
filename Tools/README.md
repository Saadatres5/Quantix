# RunPDFs

RunPDFs is an early website preview for a PDF productivity platform. Twenty-nine PDF workflows have browser-side betas; the other tool pages and department workflows remain product concepts.

## Run locally

```bash
npm install
npm run dev
```

Open the local address printed by Next.js. For a production build, run `npm run build` followed by `npm start`.

## Website structure

- `/` — product preview, searchable free-tool catalog, professional departments, product principles and FAQs
- `/tools/[tool]` — details and browser-side beta workflows for available PDF tools
- `/robots.txt`, `/sitemap.xml`, `/llms.txt` — crawler guidance, indexable page map and AI-readable product facts
- `/for-accountants`
- `/for-hr`
- `/for-construction`
- `/for-students`
- `/for-legal`
- `/for-businesses`
- `/private-pdf-tools`

The department routes are generated from `data/departments.ts`. The 50 general-purpose free PDF tools are defined in `data/free-tools.ts` and organized into six categories. Thirty-one browser-side beta tools are available: PDF to Excel, nine page-organization tools, nine PDF-export tools (including table-like CSV extraction), three PDF-creation tools, two page-editing tools, three OCR export tools, two metadata tools and two form tools. The other 19 tools are planned. Search the homepage to find tools and professional workflows.

Each working beta tool page includes tool-specific usage steps, output expectations, and limitations. Set `NEXT_PUBLIC_SITE_URL` to the verified production origin before deployment. The sitemap and absolute structured-data URLs are intentionally omitted until the domain is confirmed. Working beta tool pages are indexable; planned tool and department preview pages are marked `noindex` until they provide substantive, available workflows.

## Product status

PDF page-organization, export, creation, editing, form, metadata and OCR export tools process files locally in the browser. Text exports may not preserve the source layout; PDF-to-PowerPoint produces image-only slides. Table extraction groups positioned text heuristically. Watermarks are not a security feature. Flattening applies to interactive form fields; other annotation types may remain interactive. Metadata removal covers standard Info/XMP properties and file identifiers, not page content, attachments or every custom field. Scanned-page OCR downloads its worker and English language data from jsDelivr, but document files are not sent to that provider. OCR and table alignment can be inaccurate, so review every export. Other tools, authentication, pricing and subscriptions are not live.
