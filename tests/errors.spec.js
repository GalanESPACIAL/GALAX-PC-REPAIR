/**
 * GALAX PC REPAIR — Búsqueda de errores y warnings en consola.
 * Uso: node tests/errors.spec.js
 */
const { chromium } = require('playwright');
const URL = process.env.GALAX_TEST_URL || 'https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html';

let passed = 0, failed = 0;
function assert(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS', name); }
  else { failed++; console.log('  FAIL', name, extra || ''); }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  
  const errors = [];
  const warnings = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push('CONSOLE: ' + m.text());
    if (m.type() === 'warning') warnings.push('WARN: ' + m.text());
  });
  page.on('requestfailed', r => errors.push('REQFAIL: ' + r.url() + ' ' + (r.failure()?.errorText || '')));

  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForTimeout(2000);

  // Aceptar cookies
  const accept = page.locator('[data-cookie-accept]');
  if (await accept.count()) { await accept.click({ timeout: 2000 }).catch(() => {}); }

  // Test 1: Sin errores de página
  const pageErrors = errors.filter(e => e.startsWith('PAGEERROR'));
  assert('Sin pageerror', pageErrors.length === 0, pageErrors.slice(0, 3).join('\n'));

  // Test 2: Sin errores de consola (excepto recursos externos)
  const consoleErrors = errors.filter(e => e.startsWith('CONSOLE') && !e.includes('ERR_CONNECTION_REFUSED') && !e.includes('Failed to load resource'));
  assert('Sin errores de consola', consoleErrors.length === 0, consoleErrors.slice(0, 5).join('\n'));

  // Test 3: Sin requestfailed críticos (excluir videos abortados por navegación)
  const reqFails = errors.filter(e => e.startsWith('REQFAIL'));
  const criticalFails = reqFails.filter(e => !e.includes('favicon') && !e.includes('google') && !e.includes('analytics') && !e.includes('.mp4') && !e.includes('ERR_ABORTED'));
  assert('Sin requestfailed críticos', criticalFails.length === 0, criticalFails.slice(0, 5).join('\n'));

  // Test 4: Navegación a catálogo sin errores
  await page.evaluate(() => { location.hash = '#/catalogo'; });
  await page.waitForTimeout(1000);
  const catalogErrors = errors.filter(e => e.startsWith('PAGEERROR') || (e.startsWith('CONSOLE') && !e.includes('ERR_CONNECTION_REFUSED')));
  assert('Catálogo sin errores', catalogErrors.length === 0, catalogErrors.slice(0, 3).join('\n'));

  // Test 5: Navegación a producto sin errores
  await page.evaluate(() => {
    const link = document.querySelector('[data-open-product], .gx-media-open, .product-title button');
    if (link) link.click();
  });
  await page.waitForTimeout(1000);
  const productErrors = errors.filter(e => e.startsWith('PAGEERROR'));
  assert('Producto sin errores', productErrors.length === 0, productErrors.slice(0, 3).join('\n'));

  // Test 6: Carrito sin errores
  await page.evaluate(() => { location.hash = '#/carrito'; });
  await page.waitForTimeout(1000);
  const cartErrors = errors.filter(e => e.startsWith('PAGEERROR'));
  assert('Carrito sin errores', cartErrors.length === 0, cartErrors.slice(0, 3).join('\n'));

  // Test 7: Búsqueda sin errores
  await page.evaluate(() => { location.hash = '#/'; });
  await page.waitForTimeout(500);
  // Usar el input de búsqueda del header directamente
  const headerSearch = page.locator('.gx-header-search input, #headerSearchInput');
  if (await headerSearch.count()) {
    await headerSearch.fill('laptop');
    await page.waitForTimeout(500);
    await headerSearch.press('Enter');
    await page.waitForTimeout(500);
  }
  const searchErrors = errors.filter(e => e.startsWith('PAGEERROR'));
  assert('Búsqueda sin errores', searchErrors.length === 0, searchErrors.slice(0, 3).join('\n'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // Test 8: Airi panel sin errores
  const airiFab = page.locator('#airiFab');
  if (await airiFab.count()) {
    await airiFab.click();
    await page.waitForTimeout(1000);
    const airiErrors = errors.filter(e => e.startsWith('PAGEERROR'));
    assert('Airi sin errores', airiErrors.length === 0, airiErrors.slice(0, 3).join('\n'));
    await page.keyboard.press('Escape');
  }

  // Test 9: Menú sin errores
  const menuBtn = page.locator('.gx-menu-toggle, #menuBtn, [data-menu-open]');
  if (await menuBtn.count()) {
    await menuBtn.click();
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    const menuErrors = errors.filter(e => e.startsWith('PAGEERROR'));
    assert('Menú sin errores', menuErrors.length === 0, menuErrors.slice(0, 3).join('\n'));
  }

  // Test 10: Resumen de warnings (excluir WebGL performance warnings)
  const criticalWarnings = warnings.filter(w => !w.includes('deprecated') && !w.includes('preload') && !w.includes('WebGL') && !w.includes('GPU stall') && !w.includes('ReadPixels'));
  assert('Warnings no críticos', criticalWarnings.length === 0, criticalWarnings.slice(0, 5).join('\n'));

  console.log(`\nERRORS: ${passed} passed, ${failed} failed`);
  if (errors.length > 0) {
    console.log('\nERRORES DETECTADOS:');
    errors.slice(0, 10).forEach(e => console.log(' ', e));
  }
  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
})();
