'use strict';
const express = require('express');
const compression = require('compression');
const fs = require('fs');
const path = require('path');
const app = express();

app.disable('x-powered-by');
// Deployed behind a platform proxy (TLS termination), so trust one proxy hop
// for X-Forwarded-Proto. If the origin is ever exposed directly without a
// proxy that strips those headers, set TRUST_PROXY=false.
if (process.env.TRUST_PROXY !== 'false') app.set('trust proxy', 1);
app.use(compression());
app.use((req, res, next) => {
  const hostname = (req.headers.host || '').toLowerCase().split(':')[0];
  const isLocalHost = process.env.NODE_ENV !== 'production' &&
    (hostname === 'localhost' || hostname === '127.0.0.1');
  const isScanner = req.path === '/halal-food-checker/scanner/' ||
    req.path === '/halal-food-checker/scanner';

  // Security headers first, so redirects carry them too.
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy',
    `geolocation=(), microphone=(), camera=${isScanner ? '(self)' : '()'}`);
  if (!isLocalHost) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
      // NOTE: 'unsafe-inline' remains until inline handlers/scripts are moved
      // to files with nonces/hashes. cdn.jsdelivr.net is required by the OCR
      // worker today; self-hosting OCR is the follow-up that removes it.
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://www.google.com https://www.gstatic.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; " +
      "worker-src 'self' blob: https://cdn.jsdelivr.net; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src 'self' https://fonts.gstatic.com data:; " +
      "img-src 'self' data: https:; " +
      "connect-src 'self' https://pagead2.googlesyndication.com https://fundingchoicesmessages.google.com https://www.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://cdn.jsdelivr.net https://world.openfoodfacts.org https://formspree.io; " +
      "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://fundingchoicesmessages.google.com; " +
      "object-src 'none'; base-uri 'self'; frame-ancestors 'self'; " +
      "form-action 'self' https://formspree.io;",
  );

  if (!isLocalHost && (req.protocol !== 'https' || hostname !== 'quantixtools.com')) {
    return res.redirect(301, `https://quantixtools.com${req.originalUrl}`);
  }
  next();
});

const G410 = `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><title>410 Gone</title>
<meta name="robots" content="noindex,nofollow">
</head><body><p>This page has been permanently removed.
<a href="https://quantixtools.com/">QuantixTools — Free Islamic Tools</a></p></body></html>`;

const gonePaths = [
  '/blog',
  '/blog/best-ai-summarizer-tools',
  '/blog/ai-tools-for-students',
  '/blog/ai-tools',
  '/blog/compress-pdf-without-losing-quality',
  '/blog/pdf-to-word-free',
  '/bangkok',
  '/world-clock-widget',
  '/world-clock',
  '/ai-meeting-planner',
  '/time-management-tips',
  '/time-calculator',
  '/meeting-planner',
  '/timezone',
  '/timezone-converter',
  '/city-time',
  '/freextool',
  '/singapore',
  '/london',
  '/sydney',
  '/riyadh',
  '/abu-dhabi',
  '/time-difference/new-york-and-london',
  '/time-difference/london-and-singapore',
  '/api/indexnow',
];
gonePaths.forEach((pathname) => {
  app.get([pathname, `${pathname}/`], (_req, res) => res.status(410).send(G410));
});

const PAGE_ROUTES = {
  '/islamic-tools/': 'index.html',
  '/ar/': 'pages/ar/index.html',
  '/ar/zakat-calculator/': 'pages/ar/zakat.html',
  '/ar/halal-food-checker/': 'pages/ar/halal.html',
  '/zakat-calculator/': 'pages/zakat/index.html',
  '/zakat-calculator/uae/': 'pages/zakat/uae.html',
  '/zakat-calculator/gold/': 'pages/zakat/gold.html',
  '/zakat-calculator/crypto/': 'pages/zakat/crypto.html',
  '/zakat-calculator/nisab/': 'pages/zakat/nisab.html',
  '/zakat-calculator/stocks/': 'pages/zakat/stocks.html',
  '/zakat-calculator/business/': 'pages/zakat/business.html',
  '/halal-food-checker/': 'pages/halal/index.html',
  '/halal-food-checker/scanner/': 'pages/halal/scanner.html',
  '/halal-food-checker/e102/': 'pages/halal/e102.html',
  '/halal-food-checker/e110/': 'pages/halal/e110.html',
  '/halal-food-checker/e120/': 'pages/halal/e120.html',
  '/halal-food-checker/e150/': 'pages/halal/e150.html',
  '/halal-food-checker/e160a/': 'pages/halal/e160a.html',
  '/halal-food-checker/e300/': 'pages/halal/e300.html',
  '/halal-food-checker/e407/': 'pages/halal/e407.html',
  '/halal-food-checker/e422/': 'pages/halal/e422.html',
  '/halal-food-checker/e441/': 'pages/halal/e441.html',
  '/halal-food-checker/e471/': 'pages/halal/e471.html',
  '/halal-food-checker/e621/': 'pages/halal/e621.html',
  '/about/': 'about.html',
  '/contact/': 'contact.html',
  '/privacy-policy/': 'privacy-policy.html',
  '/terms/': 'terms.html',
};

const legacyRedirects = {
  '/index.html': '/islamic-tools/',
  '/pages/zakat/index.html': '/zakat-calculator/',
  '/pages/zakat/gold.html': '/zakat-calculator/gold/',
  '/pages/zakat/crypto.html': '/zakat-calculator/crypto/',
  '/pages/zakat/nisab.html': '/zakat-calculator/nisab/',
  '/pages/zakat/stocks.html': '/zakat-calculator/stocks/',
  '/pages/zakat/business.html': '/zakat-calculator/business/',
  '/pages/halal/index.html': '/halal-food-checker/',
  '/pages/halal/scanner.html': '/halal-food-checker/scanner/',
  '/pages/halal/e102.html': '/halal-food-checker/e102/',
  '/pages/halal/e110.html': '/halal-food-checker/e110/',
  '/pages/halal/e120.html': '/halal-food-checker/e120/',
  '/pages/halal/e150.html': '/halal-food-checker/e150/',
  '/pages/halal/e160a.html': '/halal-food-checker/e160a/',
  '/pages/halal/e300.html': '/halal-food-checker/e300/',
  '/pages/halal/e407.html': '/halal-food-checker/e407/',
  '/pages/halal/e422.html': '/halal-food-checker/e422/',
  '/pages/halal/e441.html': '/halal-food-checker/e441/',
  '/pages/halal/e471.html': '/halal-food-checker/e471/',
  '/pages/halal/e621.html': '/halal-food-checker/e621/',
  '/halal-food-checker.html': '/halal-food-checker/',
  '/zakat-crypto.html': '/zakat-calculator/crypto/',
  '/about.html': '/about/',
  '/contact.html': '/contact/',
  '/contact-us': '/contact/',
  '/contact-us/': '/contact/',
  '/privacy-policy.html': '/privacy-policy/',
  '/terms.html': '/terms/',
  '/privacy': '/privacy-policy/',
  '/privacy/': '/privacy-policy/',
  '/ar/halal-food-checker/e471/': '/ar/halal-food-checker/',
  '/ar/halal-food-checker/e120/': '/ar/halal-food-checker/',
  '/ar/zakat-calculator/gold/': '/ar/zakat-calculator/',
  '/ar/zakat-calculator/crypto/': '/ar/zakat-calculator/',
  '/zakat-calculator/usa/': '/zakat-calculator/',
  '/zakat-calculator/saudi-arabia/': '/zakat-calculator/',
};
app.use((req, res, next) => {
  const target = legacyRedirects[req.path];
  if (target) return res.redirect(301, `${target}${req.url.slice(req.path.length)}`);

  if (
    req.path !== '/' &&
    !req.path.endsWith('/') &&
    Object.prototype.hasOwnProperty.call(PAGE_ROUTES, `${req.path}/`)
  ) {
    return res.redirect(301, `/${req.path.slice(1)}/${req.url.slice(req.path.length)}`);
  }
  next();
});

const S = (file) => (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.sendFile(path.join(__dirname, file));
};
Object.entries(PAGE_ROUTES)
  .filter(([route]) => route !== '/')
  .forEach(([route, file]) => app.get(route, S(file)));

const toolsDir = path.join(__dirname, 'Tools');
let toolsHandler = null;
const unavailableToolsResponse = (res) => res.status(503)
  .set('Retry-After', '3600')
  .type('text/plain')
  .send('PDF tools are unavailable because the Tools app is not included in this deployment.');

// One canonical sitemap/robots/llms.txt at the root; the Next app's
// /tools/* variants would otherwise serve conflicting copies.
app.get('/tools/sitemap.xml', (_req, res) => res.redirect(301, '/sitemap.xml'));
app.get('/tools/robots.txt', (_req, res) => res.redirect(301, '/robots.txt'));
app.get('/tools/llms.txt', (_req, res) => res.redirect(301, '/llms.txt'));

app.use('/tools', (req, res, next) => {
  if (req.path === '/') return res.redirect(301, '/');
  if (!toolsHandler) {
    return unavailableToolsResponse(res);
  }
  if (!req.path.startsWith('/_next/') && !path.extname(req.path) && !req.path.endsWith('/')) {
    const queryIndex = req.originalUrl.indexOf('?');
    const pathname = queryIndex === -1 ? req.originalUrl : req.originalUrl.slice(0, queryIndex);
    const query = queryIndex === -1 ? '' : req.originalUrl.slice(queryIndex);
    return res.redirect(308, `${pathname}/${query}`);
  }
  return toolsHandler(req, res);
});

app.get('/ai-tools', (req, res, next) => {
  if (req.path === '/ai-tools') return res.redirect(308, '/ai-tools/');
  next();
});
app.use('/ai-tools/', (req, res) => {
  if (!toolsHandler) return unavailableToolsResponse(res);

  req.url = `/ai-tools${req.url}`;
  return toolsHandler(req, res);
});

app.get('/', (req, res) => {
  res.vary('Accept');
  res.set(
    'Link',
    '<https://quantixtools.com/llms.txt>; rel="describedby"; type="text/plain", ' +
      '<https://quantixtools.com/?format=markdown>; rel="alternate"; type="text/markdown"',
  );

  const accept = (req.get('Accept') || '').toLowerCase();
  if (req.query.format === 'markdown' || accept.split(',').some((type) =>
    type.trim().split(';')[0] === 'text/markdown')) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.type('text/markdown').sendFile(path.join(__dirname, 'index.md'));
  }

  if (!toolsHandler) {
    return unavailableToolsResponse(res);
  }
  return toolsHandler(req, res);
});
app.get('/robots.txt', S('robots.txt'));
app.get('/sitemap.xml', S('sitemap.xml'));
app.get('/ads.txt', S('ads.txt'));
app.get('/llms.txt', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('text/plain').sendFile(path.join(__dirname, 'llms.txt'));
});
app.get('/.well-known/mcp/server-card.json', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('application/json').sendFile(
    path.join(__dirname, '.well-known', 'mcp', 'server-card.json'),
  );
});

const legacyENumbers = [
  'e100','e101','e102','e104','e110','e120','e122','e124','e127','e129',
  'e131','e132','e133','e140','e141','e150','e150a','e150b','e150c','e150d',
  'e153','e160','e160a','e160b','e160c','e161b','e162','e163','e170','e171',
  'e200','e202','e210','e211','e220','e250','e251','e270','e280','e296',
  'e300','e306','e321','e322','e330','e338','e340','e341','e385','e401',
  'e404','e407','e410','e412','e414','e415','e417','e418','e420','e422',
  'e430','e431','e433','e440','e441','e442','e450','e451','e460','e461',
  'e466','e471','e472','e472b','e472c','e472e','e473','e476','e481','e482',
  'e483','e491','e492','e500','e501','e503','e516','e551','e621','e627',
  'e631','e635','e901','e903','e904','e920','e950','e951','e952','e954',
  'e955','e960','e965','e1412','e1420','e1422','e1442',
];
legacyENumbers.forEach((code) => {
  const slug = code.toLowerCase();
  const route = `/halal-food-checker/${slug}/`;
  if (PAGE_ROUTES[route]) return;

  app.get([`/halal-food-checker/${slug}`, route], (_req, res) => {
    res.redirect(301, `/halal-food-checker/?q=${slug}`);
  });
});

app.use('/css', express.static(path.join(__dirname, 'css'), {
  maxAge: '1d',
  dotfiles: 'ignore',
}));
app.use('/js', express.static(path.join(__dirname, 'js'), {
  maxAge: '1d',
  dotfiles: 'ignore',
}));
app.use('/images', express.static(path.join(__dirname, 'images'), {
  maxAge: '7d',
  dotfiles: 'ignore',
}));

app.use((_req, res) => res.status(404).sendFile(path.join(__dirname, '404.html')));

// Generic error handler: never leak stack traces to clients.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  if (res.headersSent) return;
  res.status(500).type('text/plain').send('Internal Server Error');
});

const PORT = process.env.PORT || 3000;
async function start() {
  const toolsPackagePath = path.join(toolsDir, 'package.json');
  if (fs.existsSync(toolsPackagePath)) {
    const nextPath = path.join(toolsDir, 'node_modules', 'next');
    if (!fs.existsSync(nextPath)) {
      throw new Error('Tools app dependencies are missing; install Tools dependencies before starting.');
    }

    const isDev = process.env.NODE_ENV === 'development';
    if (!isDev && !fs.existsSync(path.join(toolsDir, '.next', 'BUILD_ID'))) {
      throw new Error(
        'Tools production build is missing (Tools/.next/BUILD_ID). ' +
        'Run the build before starting, or set NODE_ENV=development for local dev.');
    }
    const next = require(nextPath);
    const toolsApp = next({ dev: isDev, dir: toolsDir });
    await toolsApp.prepare();
    toolsHandler = toolsApp.getRequestHandler();
  } else {
    console.warn('Tools app is not included; /tools routes will return HTTP 503.');
  }

  app.listen(PORT, () => console.log(`QuantixTools :${PORT}`));
}

start().catch((error) => {
  console.error('Failed to start QuantixTools:', error);
  process.exit(1);
});
