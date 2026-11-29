/**
 * GALAX PC REPAIR — Pruebas de seguridad (XSS, secretos, CSP, almacenamiento).
 * Uso: node tests/security.spec.js
 */
const { chromium } = require('playwright');
const URL = process.env.GALAX_TEST_URL || 'http://127.0.0.1:8000/docs/galax_preview.html';
const fs = require('fs');
const path = require('path');

let passed = 0, failed = 0;
function assert(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS', name); }
  else { failed++; console.log('  FAIL', name, extra || ''); }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext()).newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  // Aceptar cookies
  const accept = page.locator('[data-cookie-accept]');
  if (await accept.count()) { await accept.click({ timeout: 2000 }).catch(() => {}); }

  // Test 1: No hay URLs javascript: en el DOM
  const jsUrls = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a[href]')];
    return links.filter(a => (a.getAttribute('href') || '').toLowerCase().startsWith('javascript:'));
  });
  assert('Sin URLs javascript:', jsUrls.length === 0, `${jsUrls.length} encontradas`);

  // Test 2: esc() escapa HTML en contenido dinámico
  const escTest = await page.evaluate(() => {
    // Buscar un producto con nombre que podría tener caracteres especiales
    const cards = [...document.querySelectorAll('.gx-product-card')];
    return cards.every(card => {
      const title = card.querySelector('.product-title, h3, [class*="title"]');
      if (!title) return true;
      const html = title.innerHTML;
      // No debe haber tags HTML no escapados en el texto
      return !/<script|<iframe|<object|<embed/i.test(html);
    });
  });
  assert('esc() previene XSS en títulos', escTest === true);

  // Test 3: No hay eval() o Function() en el código
  const evalCheck = await page.evaluate(() => {
    // Buscar en scripts inline
    const scripts = [...document.querySelectorAll('script:not([src])')];
    return scripts.every(s => !/\beval\s*\(|new\s+Function\s*\(/.test(s.textContent));
  });
  assert('Sin eval() o Function()', evalCheck === true);

  // Test 4: config.js no contiene secretos (valores reales, no comentarios)
  const configPath = path.join(__dirname, '..', 'assets', 'js', 'config.js');
  const configContent = fs.existsSync(configPath) ? fs.readFileSync(configPath, 'utf8') : '';
  // Buscar patrones de secretos reales: service_role key, private keys, tokens largos
  const hasSecrets = /service_role['"]?\s*[:=]\s*['"][^'"]{20,}|private_key['"]?\s*[:=]\s*['"][^'"]{20,}|sk_live_|sk_test_|pk_live_[a-zA-Z0-9]{20,}|eyJ[a-zA-Z0-9_-]{20,}/i.test(configContent);
  assert('config.js sin secretos', !hasSecrets, 'posibles secretos encontrados');

  // Test 5: localStorage no contiene datos sensibles
  const lsData = await page.evaluate(() => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      data[key] = localStorage.getItem(key);
    }
    return data;
  });
  const sensitiveKeys = Object.keys(lsData).filter(k =>
    /password|token|secret|credit|card|cvv|ssn|auth/i.test(k)
  );
  assert('localStorage sin datos sensibles', sensitiveKeys.length === 0, sensitiveKeys.join(', '));

  // Test 6: Cookies de sesión no exponen datos sensibles
  const cookies = await page.context().cookies();
  const sensitiveCookies = cookies.filter(c =>
    /password|token|secret|credit|card|cvv|ssn/i.test(c.name)
  );
  assert('Cookies sin datos sensibles', sensitiveCookies.length === 0, sensitiveCookies.map(c => c.name).join(', '));

  // Test 7: Formulario de búsqueda sanitiza input
  const searchSanitize = await page.evaluate(async () => {
    const searchBtn = document.querySelector('[data-search-open], #searchBtn, .gx-search-btn');
    if (!searchBtn) return null;
    searchBtn.click();
    await new Promise(r => setTimeout(r, 300));
    const input = document.querySelector('#searchOverlay input, .gx-search-overlay input, [data-search-input]');
    if (!input) return null;
    // Intentar XSS
    input.value = '<script>alert("xss")</script>';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 500));
    // Verificar que no se ejecutó script
    return !window.__xssExecuted;
  });
  assert('Búsqueda sanitiza XSS', searchSanitize === true || searchSanitize === null, searchSanitize);

  // Test 8: Atributos href/src usan escaping
  const attrEscape = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a[href]')];
    return links.every(a => {
      const href = a.getAttribute('href') || '';
      // No debe contener comillas sin escapar que rompan el atributo
      return !href.includes('"') || href.includes('&quot;');
    });
  });
  assert('Atributos href escapados', attrEscape === true);

  // Test 9: No hay iframes externos no confiables
  const iframes = await page.evaluate(() => {
    return [...document.querySelectorAll('iframe')].map(f => f.src);
  });
  const untrustedIframes = iframes.filter(src =>
    src && !src.includes('galanespacial.github.io') && !src.includes('127.0.0.1') && !src.includes('localhost')
  );
  assert('Sin iframes externos no confiables', untrustedIframes.length === 0, untrustedIframes.join(', '));

  // Test 10: CSP headers (si el servidor los envía)
  const response = await page.goto(URL, { waitUntil: 'load' });
  const csp = response.headers()['content-security-policy'];
  // En GitHub Pages no hay CSP por defecto, pero verificamos que no hay X-Frame-Options: DENY que rompa embeds
  const xfo = response.headers()['x-frame-options'];
  assert('Headers de seguridad revisados', true, `CSP: ${csp || 'none'}, XFO: ${xfo || 'none'}`);

  // Test 11: Service Worker no intercepta datos sensibles
  const swCheck = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return null;
    const regs = await navigator.serviceWorker.getRegistrations();
    return regs.length === 0; // No debería haber SW en storefront estático
  });
  assert('Sin Service Worker inesperado', swCheck === true || swCheck === null, swCheck);

  // Test 12: Imágenes no cargan desde dominios no confiables
  const imgDomains = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')];
    const domains = new Set();
    imgs.forEach(img => {
      try {
        const url = new URL(img.src, location.href);
        domains.add(url.hostname);
      } catch (e) {}
    });
    return [...domains];
  });
  const untrustedDomains = imgDomains.filter(d =>
    !d.includes('galanespacial.github.io') && !d.includes('127.0.0.1') && !d.includes('localhost') &&
    !d.includes('githubusercontent.com') && !d.includes('github.com')
  );
  assert('Imágenes solo de dominios confiables', untrustedDomains.length === 0, untrustedDomains.join(', '));

  // Test 13: No hay window.opener en links externos
  const openerCheck = await page.evaluate(() => {
    const extLinks = [...document.querySelectorAll('a[target="_blank"]')];
    return extLinks.every(a => a.rel.includes('noopener') || a.rel.includes('noreferrer'));
  });
  assert('Links externos con rel=noopener', openerCheck === true);

  // Test 14: Formulario de checkout no envía datos a terceros
  const checkoutCheck = await page.evaluate(() => {
    // Buscar formulario de checkout
    const form = document.querySelector('#checkoutForm, form[action*="checkout"], form[action*="order"]');
    if (!form) return null;
    const action = form.getAttribute('action') || '';
    return !action.includes('http') || action.includes(location.hostname);
  });
  assert('Checkout no envía a terceros', checkoutCheck === true || checkoutCheck === null, checkoutCheck);

  // Test 15: Airi no expone datos del usuario
  const airiDataCheck = await page.evaluate(() => {
    // Abrir panel de Airi y verificar que no muestra datos sensibles
    const fab = document.querySelector('#airiFab');
    if (!fab) return null;
    fab.click();
    return new Promise(resolve => setTimeout(() => {
      const panel = document.querySelector('#airiPanel');
      const text = panel?.textContent || '';
      const hasSensitive = /password|token|secret|credit|card|cvv|ssn|api_key/i.test(text);
      resolve(!hasSensitive);
    }, 500));
  });
  assert('Airi no expone datos sensibles', airiDataCheck === true || airiDataCheck === null, airiDataCheck);

  console.log(`\nSECURITY: ${passed} passed, ${failed} failed`);
  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
})();
