/* QuantixTools — Product Halal Scanner */
/* Scans barcode -> Open Food Facts API -> matches ingredients against E-number database */

(function () {
  'use strict';

  let html5QrCode = null;
  let isScanning = false;

  /* ── Status helpers ── */
  function setStatus(msg, type) {
    const el = document.getElementById('scan-status');
    if (!el) return;
    el.textContent = msg;
    el.className = 'scan-status' + (type ? ' scan-status-' + type : '');
  }

  function showSection(id) {
    ['scan-idle', 'scan-active', 'scan-loading', 'scan-result', 'scan-error'].forEach(s => {
      const el = document.getElementById(s);
      if (el) el.style.display = s === id ? 'block' : 'none';
    });
  }

  /* ── Start camera scanning ── */
  window.startScan = function () {
    if (isScanning) return;
    showSection('scan-active');
    setStatus('Point your camera at a barcode', 'info');

    if (typeof Html5Qrcode === 'undefined') {
      setStatus('Scanner library failed to load. Check your connection.', 'error');
      showSection('scan-error');
      return;
    }

    html5QrCode = new Html5Qrcode('qr-reader');
    const config = { fps: 10, qrbox: { width: 250, height: 150 }, aspectRatio: 1.5 };

    html5QrCode.start(
      { facingMode: 'environment' },
      config,
      (decodedText) => {
        onBarcodeDetected(decodedText);
      },
      () => { /* ignore per-frame scan failures */ }
    ).then(() => {
      isScanning = true;
    }).catch((err) => {
      setStatus('Camera access denied or unavailable. Try manual entry below.', 'error');
      console.error('Scanner start error:', err);
    });
  };

  /* ── Stop scanning ── */
  window.stopScan = function () {
    if (html5QrCode && isScanning) {
      html5QrCode.stop().then(() => {
        isScanning = false;
        showSection('scan-idle');
      }).catch(() => {});
    } else {
      showSection('scan-idle');
    }
  };

  /* ── Manual barcode entry ── */
  window.submitManualBarcode = function () {
    const input = document.getElementById('manual-barcode');
    const code = (input?.value || '').trim();
    if (!code) {
      setStatus('Please enter a barcode number', 'error');
      return;
    }
    if (html5QrCode && isScanning) {
      html5QrCode.stop().catch(() => {});
      isScanning = false;
    }
    onBarcodeDetected(code);
  };

  /* ── Handle detected barcode ── */
  async function onBarcodeDetected(rawBarcode) {
    const barcode = String(rawBarcode || '').trim();
    if (!/^\d{8,14}$/.test(barcode)) {
      showSection('scan-error');
      showError('That does not look like a product barcode (8-14 digits). Check the number and try again, or search E-numbers manually.');
      return;
    }
    if (html5QrCode && isScanning) {
      try { await html5QrCode.stop(); } catch (e) {}
      isScanning = false;
    }
    showSection('scan-loading');
    document.getElementById('loading-barcode').textContent = barcode;

    try {
      const product = await fetchProductByBarcode(barcode);
      if (!product) {
        showError('Product not found in the database. Try a different barcode or check manually using our E-number search.');
        return;
      }
      renderProductResult(product, barcode);
    } catch (err) {
      console.error('Product lookup error:', err);
      showError('Could not reach the product database. Check your connection and try again.');
    }
  }

  /* ── Fetch product from Open Food Facts (free, no API key) ── */
  async function fetchProductByBarcode(barcode) {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=product_name,brands,ingredients_text,ingredients,additives_tags,image_front_url,countries`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Network error');
    const data = await res.json();
    if (data.status !== 1 || !data.product) return null;
    return data.product;
  }

  /* ── Extract E-numbers from additives_tags and ingredient text ── */
  function extractENumbers(product) {
    const found = [];
    const add = (raw) => {
      const code = 'E' + String(raw).toUpperCase();
      if (!found.includes(code)) found.push(code);
    };
    (product.additives_tags || []).forEach(tag => {
      // tags look like "en:e471", "en:e150d", "en:e1412"
      const match = String(tag).match(/e(\d{3,4}[a-z]?)(?![0-9a-z])/i);
      if (match) add(match[1]);
    });
    const text = product.ingredients_text || '';
    for (const match of text.matchAll(/\bE\s?(\d{3,4}[a-z]?)(?![0-9a-z])/gi)) add(match[1]);
    return found;
  }

  /* Named ingredients that additive tags alone would miss. This is a
     flagging aid, not a certification determination. */
  const NAMED_FLAGS = [
    { label: 'Pork / lard / bacon / ham', level: 'haram', re: /\b(pork|lard|bacon|ham|porcine)\b/i },
    { label: 'Alcohol / wine / beer / spirits', level: 'haram', re: /\b(alcohol|ethanol|wine|beer|rum|vodka|whisky|whiskey|brandy|liqueur)\b/i },
    { label: 'Gelatine/gelatin (source-dependent)', level: 'mashbooh', re: /\b(gelatine|gelatin)\b/i },
    { label: 'Carmine / cochineal (source/scholarly views differ)', level: 'mashbooh', re: /\b(carmine|cochineal)\b/i },
  ];
  function namedIngredientFlags(product) {
    const text = product.ingredients_text || '';
    if (!text) return [];
    return NAMED_FLAGS.filter(f => f.re.test(text));
  }

  /* ── Render the scan result ── */
  function renderProductResult(product, barcode) {
    const eNumbers = extractENumbers(product);
    const dbResults = eNumbers.map(code => window.getENumber ? window.getENumber(code) : null).filter(Boolean);
    const unknownCodes = eNumbers.filter(code =>
      !(window.getENumber && window.getENumber(code)));
    const namedFlags = namedIngredientFlags(product);
    const hasIngredients = Boolean((product.ingredients_text || '').trim());

    // Never present a positive assurance from incomplete data: unknown
    // additives, missing ingredient text, or no detected additives at all
    // are "insufficient data", not halal.
    let overall = 'insufficient';
    if (dbResults.some(e => e.status === 'X') || namedFlags.some(f => f.level === 'haram')) {
      overall = 'haram';
    } else if (dbResults.some(e => e.status === 'M') || namedFlags.some(f => f.level === 'mashbooh')) {
      overall = 'mashbooh';
    } else if (dbResults.length > 0 && unknownCodes.length === 0 && hasIngredients) {
      overall = 'no-flagged';
    }

    const verdictConfig = {
      'no-flagged': { label: 'No flagged additives detected', cls: 'verdict-halal', note: 'No haram or doubtful additives were detected in the data returned for this product. This is not a Halal determination — always verify halal certification on the packaging.' },
      haram: { label: '✗ Flagged ingredient(s) detected', cls: 'verdict-haram', note: 'This product lists at least one ingredient/additive flagged in our database. Check certification and the full ingredient list.' },
      mashbooh: { label: '⚠ Doubtful / source-dependent ingredient(s)', cls: 'verdict-mashbooh', note: 'This product contains ingredient(s) whose source cannot be confirmed without certification.' },
      insufficient: { label: '? Insufficient data — not a Halal determination', cls: 'verdict-mashbooh', note: unknownCodes.length
        ? `Detected additive(s) ${unknownCodes.join(', ')} are not classified in our database, so no positive conclusion can be drawn. Check the ingredients and certification manually.`
        : 'We do not have complete ingredient/additive data for this product, so no positive conclusion can be drawn. Check the ingredients and certification manually.' }
    };
    const v = verdictConfig[overall];

    document.getElementById('result-product-name').textContent = product.product_name || 'Unknown Product';
    document.getElementById('result-product-brand').textContent = product.brands || '';
    document.getElementById('result-barcode').textContent = barcode;

    const img = document.getElementById('result-product-image');
    if (product.image_front_url && /^https:\/\//i.test(product.image_front_url)) {
      img.src = product.image_front_url;
      img.style.display = 'block';
      img.alt = (product.product_name || 'Product') + ' packaging photo';
    } else {
      img.style.display = 'none';
    }

    const verdictEl = document.getElementById('result-verdict');
    verdictEl.className = 'verdict ' + v.cls;
    verdictEl.style.fontSize = '1.2rem';
    verdictEl.innerHTML = v.label;
    document.getElementById('result-verdict-note').textContent = v.note;

    // E-number breakdown
    const breakdown = document.getElementById('result-enumbers');
    const extraNotes = [
      ...namedFlags.map(f => `<p style="color:var(--text-muted);font-size:.875rem">Named ingredient flagged: <strong>${f.label}</strong> (${f.level === 'haram' ? 'flagged' : 'doubtful/source-dependent'}).</p>`),
      ...(unknownCodes.length ? [`<p style="color:var(--text-muted);font-size:.875rem">Detected but not classified in our database: <strong>${unknownCodes.join(', ')}</strong>. <a href="/halal-food-checker/">Search manually →</a></p>`] : []),
    ].join('');
    if (dbResults.length > 0) {
      breakdown.innerHTML = dbResults.map(e => `
        <div class="enumber-card" style="margin-bottom:.5rem">
          <div class="enumber-card-header">
            <div><span class="enumber-code">${e.code}</span><span class="enumber-name">${e.name}</span></div>
            <span class="verdict ${e.status === 'H' ? 'verdict-halal' : e.status === 'X' ? 'verdict-haram' : 'verdict-mashbooh'}">${e.status === 'H' ? '✓ Halal' : e.status === 'X' ? '✗ Haram' : '⚠ Mashbooh'}</span>
          </div>
          <p class="enumber-desc">${e.desc}</p>
        </div>`).join('') + extraNotes;
    } else if (eNumbers.length > 0) {
      breakdown.innerHTML = extraNotes || `<p style="color:var(--text-muted);font-size:.875rem">Detected additives (${eNumbers.join(', ')}) are not yet in our detailed database. <a href="/halal-food-checker/">Search them manually here →</a></p>`;
    } else {
      breakdown.innerHTML = (extraNotes || '') + `<p style="color:var(--text-muted);font-size:.875rem">No E-numbers were tagged for this product in the database.</p>`;
    }

    // Raw ingredients text
    const ingredientsBox = document.getElementById('result-ingredients-text');
    if (product.ingredients_text) {
      ingredientsBox.textContent = product.ingredients_text;
      ingredientsBox.parentElement.style.display = 'block';
    } else {
      ingredientsBox.parentElement.style.display = 'none';
    }

    showSection('scan-result');
  }

  function showError(message) {
    document.getElementById('error-message').textContent = message;
    showSection('scan-error');
  }

  /* ── Reset to scan again ── */
  window.scanAnother = function () {
    showSection('scan-idle');
    const input = document.getElementById('manual-barcode');
    if (input) input.value = '';
  };

  document.addEventListener('DOMContentLoaded', function () {
    showSection('scan-idle');
  });

})();
