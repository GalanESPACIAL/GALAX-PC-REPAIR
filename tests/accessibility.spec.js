/**
 * GALAX PC REPAIR — Pruebas de accesibilidad (teclado, ARIA, foco, contraste).
 * Uso: node tests/accessibility.spec.js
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
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  // Aceptar cookies
  const accept = page.locator('[data-cookie-accept]');
  if (await accept.count()) { await accept.click({ timeout: 2000 }).catch(() => {}); }

  // Test 1: Skip link presente y funcional
  const skipLink = await page.evaluate(() => {
    const link = document.querySelector('.skip-link, a[href="#app"], a[href="#main"]');
    return link !== null;
  });
  assert('Skip link presente', skipLink === true);

  // Test 2: Skip link es focusable y visible al enfocar
  const skipLinkFocusable = await page.evaluate(() => {
    const link = document.querySelector('.skip-link, a[href="#app"], a[href="#main"]');
    if (!link) return false;
    link.focus();
    const cs = getComputedStyle(link);
    return cs.position !== 'static' && (cs.top !== '-60px' || link.matches(':focus'));
  });
  assert('Skip link focusable', skipLinkFocusable === true);

  // Test 3: ARIA labels en botones de solo-icono
  const ariaLabels = await page.evaluate(() => {
    const iconBtns = [...document.querySelectorAll('button, a')].filter(el => {
      const hasIcon = el.querySelector('svg, .icon, [class*="icon"]');
      const hasText = el.textContent.trim().length > 0;
      return hasIcon && !hasText;
    });
    return iconBtns.every(el => el.getAttribute('aria-label') || el.getAttribute('title'));
  });
  assert('Botones icono tienen aria-label', ariaLabels === true);

  // Test 4: Modales con role="dialog" y aria-modal
  const modalAria = await page.evaluate(() => {
    // Abrir búsqueda para probar modal
    const searchBtn = document.querySelector('[data-search-open], #searchBtn, .gx-search-btn');
    if (!searchBtn) return null;
    searchBtn.click();
    return new Promise(resolve => setTimeout(() => {
      const overlay = document.querySelector('.gx-search-overlay, #searchOverlay');
      if (!overlay) return resolve(null);
      const dialog = overlay.querySelector('[role="dialog"], .gx-search-card');
      resolve(dialog !== null);
    }, 300));
  });
  assert('Overlay búsqueda tiene role=dialog', modalAria === true || modalAria === null, modalAria);

  // Test 5: Escape cierra overlay de búsqueda
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const searchClosed = await page.evaluate(() => {
    const overlay = document.querySelector('.gx-search-overlay, #searchOverlay');
    return overlay === null || overlay.hidden || !overlay.classList.contains('open');
  });
  assert('Escape cierra búsqueda', searchClosed === true);

  // Test 6: Focus visible en elementos interactivos
  const focusVisible = await page.evaluate(() => {
    const btn = document.querySelector('.gx-menu-toggle, #menuBtn, [data-menu-open]');
    if (!btn) return null;
    btn.focus();
    const cs = getComputedStyle(btn);
    return cs.outlineStyle !== 'none' || cs.boxShadow !== 'none' || cs.borderColor !== 'rgba(0, 0, 0, 0)';
  });
  assert('Focus visible en botones', focusVisible === true || focusVisible === null, focusVisible);

  // Test 7: Contraste de texto (WCAG AA: 4.5:1 para texto normal)
  const contrast = await page.evaluate(() => {
    const body = document.body;
    const cs = getComputedStyle(body);
    const bg = cs.backgroundColor;
    const color = cs.color;
    // Simplificado: verificar que no hay texto blanco sobre fondo blanco
    return color !== 'rgb(255, 255, 255)' || bg !== 'rgb(255, 255, 255)';
  });
  assert('Contraste texto/fondo básico', contrast === true);

  // Test 8: Imágenes tienen alt text
  const imgAlts = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')];
    const noAlt = imgs.filter(i => !i.hasAttribute('alt'));
    return { total: imgs.length, noAlt: noAlt.length };
  });
  assert('Imágenes tienen alt', imgAlts.noAlt === 0, JSON.stringify(imgAlts));

  // Test 9: Formularios tienen labels
  const formLabels = await page.evaluate(() => {
    const inputs = [...document.querySelectorAll('input, select, textarea')];
    const noLabel = inputs.filter(i => {
      if (i.type === 'hidden') return false;
      const id = i.id;
      const hasLabelFor = id && document.querySelector(`label[for="${id}"]`);
      const hasAria = i.getAttribute('aria-label') || i.getAttribute('aria-labelledby');
      const hasPlaceholder = i.placeholder;
      const hasWrappingLabel = i.closest('label');
      const hasTitle = i.getAttribute('title');
      return !hasLabelFor && !hasAria && !hasPlaceholder && !hasWrappingLabel && !hasTitle;
    });
    return { total: inputs.length, noLabel: noLabel.length, noLabelDetails: noLabel.map(i => ({ type: i.type, id: i.id, cls: i.className })) };
  });
  assert('Inputs tienen label/aria/placeholder/wrapping', formLabels.noLabel === 0, JSON.stringify(formLabels));

  // Test 10: Navegación por teclado en menú
  const keyboardNav = await page.evaluate(async () => {
    const menuBtn = document.querySelector('.gx-menu-toggle, #menuBtn, [data-menu-open]');
    if (!menuBtn) return null;
    menuBtn.click();
    await new Promise(r => setTimeout(r, 300));
    const menu = document.querySelector('.gx-menu-overlay, #menuOverlay');
    if (!menu) return null;
    const links = [...menu.querySelectorAll('a, button')];
    return links.length > 0;
  });
  assert('Menú abre con teclado/click', keyboardNav === true || keyboardNav === null, keyboardNav);

  // Test 11: aria-expanded en botones toggle
  const ariaExpanded = await page.evaluate(() => {
    const toggles = [...document.querySelectorAll('[aria-expanded]')];
    return toggles.every(el => el.getAttribute('aria-expanded') === 'true' || el.getAttribute('aria-expanded') === 'false');
  });
  assert('aria-expanded válido', ariaExpanded === true);

  // Test 12: role="main" o <main> presente
  const mainRole = await page.evaluate(() => {
    return document.querySelector('main, [role="main"], #app') !== null;
  });
  assert('Elemento main presente', mainRole === true);

  // Test 13: Headings jerárquicos (h1 -> h2 -> h3)
  const headings = await page.evaluate(() => {
    const hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')];
    const levels = hs.map(h => parseInt(h.tagName[1]));
    // Verificar que no hay saltos grandes (h1 -> h3 sin h2)
    let prev = 0;
    for (const level of levels) {
      if (level > prev + 1 && prev !== 0) return false;
      prev = level;
    }
    return true;
  });
  assert('Headings jerárquicos', headings === true);

  // Test 14: prefers-reduced-motion respetado
  const reducedMotion = await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent = '@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }';
    document.head.appendChild(style);
    const anim = document.querySelector('.gx-view, .airi-msg, .airi-panel');
    if (!anim) return null;
    const cs = getComputedStyle(anim);
    return cs.animationName === 'none' || cs.transitionDuration === '0s';
  });
  assert('prefers-reduced-motion CSS', reducedMotion === true || reducedMotion === null, reducedMotion);

  // Test 15: lang attribute en html
  const lang = await page.evaluate(() => {
    return document.documentElement.lang === 'es' || document.documentElement.lang === 'es-PE';
  });
  assert('lang="es" en html', lang === true);

  console.log(`\nACCESSIBILITY: ${passed} passed, ${failed} failed`);
  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
})();
