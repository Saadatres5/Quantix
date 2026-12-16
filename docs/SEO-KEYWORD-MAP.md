# QuantixTools SEO keyword map

Goal: Google page 1 through search-intent quality, not keyword stuffing.
Head terms (`merge pdf`, `free pdf tools`, `zakat calculator`) are highly
competitive; the realistic route is privacy-differentiated long-tail PDF
queries, global Zakat queries in major currencies, and source-dependent Halal questions where
QuantixTools already has working tools. No ranking is guaranteed; measure in
Google Search Console and expand what gets impressions.

## Seed / short-tail / long-tail by cluster

### PDF tools (31 beta; planned tools stay noindex until working)
- Seed: free pdf tools, pdf converter, merge pdf
- Short-tail: merge pdf online, split pdf, pdf to word, pdf to excel, pdf to jpg
- Long-tail targets: merge pdf online free no upload; combine pdf files in
  browser; split pdf by page range 1-3 5-7; extract pages from pdf; pdf to
  excel extract tables to xlsx; pdf bank statement to excel; pdf to word
  editable docx; scanned pdf to word/excel/text OCR online free English;
  remove pdf metadata online; edit pdf metadata author title; pdf to markdown
  for ChatGPT/notes; fill pdf form online free; flatten pdf form fields.
- Page pattern: title `[Tool] Online Free — No Upload, No Sign-Up`, H1
  `[Tool] online — free, in your browser`, tool first, how-to, limits,
  privacy, limitations, visible FAQs matching FAQ schema, related beta tools.
- Build priority for SEO: compress pdf, word to pdf, sign/protect,
  searchable OCR. Do not index planned-tool pages before they work.

### Zakat (global audience; UAE is one country guide, not the target market)
- Seed: zakat calculator; short-tail: zakat calculator online free, nisab calculator,
  zakat on gold, zakat on crypto.
- Long-tail: zakat calculator in USD/GBP/EUR/AED; how to calculate zakat step by step; gold nisab 85g
  silver 595g; zakat on 22k/21k/18k gold jewellery; how many grams of 22k gold
  is nisab (92.73g); zakat on bitcoin/ethereum/stablecoins/staking; zakat on
  stocks/dividends; zakat on business inventory/receivables/rental income;
  how to calculate zakat step by step; hawl lunar year.
- Country guide: `/zakat-calculator/uae/` (one locale among many; Search Console shows US/UK as top countries). Do not target “nisab today” unless
  prices are dated/sourced or user-entered; stored prices are estimates.

### Halal E-numbers / scanner
- Seed: halal e number checker; short-tail: haram e numbers list, is e471
  halal, halal barcode scanner.
- Long-tail: check e number online; halal barcode scanner online no app;
  is e441 gelatine halal beef pork fish; is e120 carmine halal; is e621 MSG
  halal; is e422 glycerin halal; is e407 carrageenan halal; e150a/b/c/d
  caramel halal; is e160a beta carotene halal (annatto is e160b).
- Guide pattern: short answer (plant/certified vs pork vs unstated), what it
  is, sources, label clues, certifier views, foods, not-certification
  disclaimer, visible FAQs, related guides + checker/scanner links.
- Next sourced guides if evidence is added: e322 lecithin, e904 shellac,
  e920 L-cysteine. Do not create pages for all 104 additives.

### AI tools directory
- Seed: free ai tools directory; short-tail: ai tools with free plan.
- Long-tail: free ai tools no sign up (only for verified no-account tools),
  best free ai image/coding/research tools with free-tier limits.
- Add `lastVerified`, account-required and free-limit fields before creating
  category or per-tool pages. Disclose affiliate/sponsorship status.

## Indexation checklist
- One canonical sitemap at `/sitemap.xml` (63 URLs); `/tools/sitemap.xml`,
  `/tools/robots.txt`, `/tools/llms.txt` 301 to root versions.
- Unique title/meta/H1, self-canonical, visible FAQs = FAQ schema.
- Internal links from hubs within two clicks; descriptive varied anchors.
- After deploy: submit sitemap in Google Search Console, request indexing
  for `/`, top PDF tools, `/zakat-calculator/uae/`, halal hub/scanner, then
  monitor queries/impressions before adding more pages.
- Remaining technical SEO: 1200×630 OG image, asset fingerprinting,
  self-host OCR/scanner libraries, dated Zakat prices, per-entry Halal sources.
