/**
 * GALAX PC REPAIR — Pruebas de rendimiento (LCP, CLS, INP, carga).
 * Uso: node tests/performance.spec.js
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

  // Inyectar PerformanceObserver antes de la navegación
  await page.addInitScript(() => {
    window.__lcp = null;
    window.__cls = 0;
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length > 0) window.__lcp = entries[entries.length - 1].startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch (e) { /* PerformanceObserver no soportado */ }
  });

  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForTimeout(2000);

  const metrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');
    const resources = performance.getEntriesByType('resource');
    
    const lcpTime = window.__lcp;
    const clsScore = window.__cls || 0;
    const fcp = paint.find(p => p.name === 'first-contentful-paint');
    const fcpTime = fcp ? fcp.startTime : null;
    
    // Recursos pesados (excluir lazy-loaded images/videos)
    const heavyResources = resources.filter(r => {
      const size = r.transferSize;
      const isLazy = r.name.includes('lazy') || r.initiatorType === 'img' || r.initiatorType === 'video';
      return size > 500000 && !isLazy;
    }).map(r => ({
      name: r.name.split('/').pop(),
      size: Math.round(r.transferSize / 1024) + 'KB',
      duration: Math.round(r.duration) + 'ms',
      type: r.initiatorType
    }));
    
    // JS total
    const jsResources = resources.filter(r => r.name.endsWith('.js'));
    const jsTotal = jsResources.reduce((sum, r) => sum + r.transferSize, 0);
    
    // CSS total
    const cssResources = resources.filter(r => r.name.endsWith('.css'));
    const cssTotal = cssResources.reduce((sum, r) => sum + r.transferSize, 0);
    
    return {
      domContentLoaded: Math.round(nav.domContentLoadedEventEnd),
      loadComplete: Math.round(nav.loadEventEnd),
      fcp: fcpTime ? Math.round(fcpTime) : null,
      lcp: lcpTime ? Math.round(lcpTime) : null,
      cls: Math.round(clsScore * 1000) / 1000,
      jsTotal: Math.round(jsTotal / 1024) + 'KB',
      cssTotal: Math.round(cssTotal / 1024) + 'KB',
      heavyResources,
      resourceCount: resources.length
    };
  });

  console.log('\nMÉTRICAS DE RENDIMIENTO:');
  console.log(JSON.stringify(metrics, null, 2));

  // Aceptar cookies
  const accept = page.locator('[data-cookie-accept]');
  if (await accept.count()) { await accept.click({ timeout: 2000 }).catch(() => {}); }

  // Test 1: LCP < 2.5s (bueno)
  assert('LCP < 2500ms', metrics.lcp !== null && metrics.lcp < 2500, `LCP=${metrics.lcp}ms`);

  // Test 2: CLS < 0.1 (bueno)
  assert('CLS < 0.1', metrics.cls < 0.1, `CLS=${metrics.cls}`);

  // Test 3: FCP < 1.8s
  assert('FCP < 1800ms', metrics.fcp !== null && metrics.fcp < 1800, `FCP=${metrics.fcp}ms`);

  // Test 4: JS total < 500KB (sin three.js en carga inicial)
  const jsKB = parseInt(metrics.jsTotal);
  assert('JS inicial < 500KB', jsKB < 500, `JS=${metrics.jsTotal}`);

  // Test 5: Recursos pesados son lazy-loaded (no bloquean init)
  const heavyCheck = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')];
    const videos = [...document.querySelectorAll('video')];
    const heavyImgs = imgs.filter(i => {
      const src = i.src || i.getAttribute('data-src') || '';
      return src && (src.includes('.mp4') || src.includes('.jpg') || src.includes('.png') || src.includes('.webp'));
    });
    const lazyImgs = heavyImgs.filter(i => i.loading === 'lazy' || i.fetchPriority === 'high');
    const notLazy = heavyImgs.filter(i => i.loading !== 'lazy' && i.fetchPriority !== 'high').map(i => ({
      src: (i.src || '').split('/').pop(),
      loading: i.loading || 'none'
    }));
    const lazyVideos = videos.filter(v => v.preload === 'none' || v.preload === 'metadata' || v.loading === 'lazy');
    return {
      totalHeavy: heavyImgs.length + videos.length,
      lazyImgs: lazyImgs.length,
      lazyVideos: lazyVideos.length,
      notLazy: notLazy.slice(0, 5),
      allLazy: lazyImgs.length === heavyImgs.length && lazyVideos.length === videos.length
    };
  });
  assert('Recursos pesados lazy-loaded', heavyCheck.allLazy || heavyCheck.totalHeavy === 0, JSON.stringify(heavyCheck));

  // Test 6: three.js NO cargado en init
  const threeLoaded = await page.evaluate(() => {
    return performance.getEntriesByType('resource').some(r => r.name.includes('three.module'));
  });
  assert('three.js no cargado en init', threeLoaded === false);

  // Test 7: DOM Content Loaded < 1.5s
  assert('DCL < 1500ms', metrics.domContentLoaded < 1500, `DCL=${metrics.domContentLoaded}ms`);

  // Test 8: Load Complete < 3s
  assert('Load < 3000ms', metrics.loadComplete < 3000, `Load=${metrics.loadComplete}ms`);

  // Test 9: Número de recursos razonable (< 100)
  assert('Recursos < 100', metrics.resourceCount < 100, `count=${metrics.resourceCount}`);

  // Test 10: Lazy loading de imágenes
  const lazyImages = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')];
    const lazy = imgs.filter(i => i.loading === 'lazy');
    return { total: imgs.length, lazy: lazy.length };
  });
  assert('Imágenes lazy loading', lazyImages.lazy > 0, JSON.stringify(lazyImages));

  console.log(`\nPERFORMANCE: ${passed} passed, ${failed} failed`);
  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
})();
