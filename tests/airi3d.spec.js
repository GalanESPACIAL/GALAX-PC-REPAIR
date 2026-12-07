/** Verificación del 3D de Airi con import dinámico de three.js. node tests/airi3d.spec.js */
const { chromium } = require('playwright');
const URL = process.env.GALAX_TEST_URL || 'https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html';

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=swiftshader', '--enable-webgl'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

  const issues = [];
  try {
    await page.goto(URL, { waitUntil: 'load' });
    await page.waitForTimeout(500);

    // 1) Verificar que three.js NO se cargó en la carga inicial
    const threeLoadedOnInit = await page.evaluate(() => {
      return performance.getEntriesByType('resource').some(r => r.name.includes('three.module'));
    });
    if (threeLoadedOnInit) issues.push('three.module.js se cargó en la carga inicial (debería ser lazy)');

    // 2) Abrir el panel de Airi
    await page.click('#airiFab');
    await page.waitForTimeout(300);

    // 3) Verificar que el panel abrió
    const panelOpen = await page.evaluate(() => document.getElementById('airiPanel').classList.contains('open'));
    if (!panelOpen) issues.push('panel de Airi no abrió');

    // 4) Esperar a que el 3D esté listo (máx 15s)
    let ready = false;
    try {
      await page.waitForFunction(() => window.__AIRI_READY === true, { timeout: 15000 });
      ready = true;
    } catch { /* timeout */ }
    if (!ready) issues.push('__AIRI_READY no se activó en 15s (three.js/GLB no cargó)');

    // 5) Verificar que three.js se cargó DESPUÉS de abrir el panel
    const threeLoadedAfterOpen = await page.evaluate(() => {
      return performance.getEntriesByType('resource').some(r => r.name.includes('three.module'));
    });
    if (!threeLoadedAfterOpen) issues.push('three.module.js NO se cargó tras abrir el panel');

    // 6) Verificar que hay un canvas en stageCanvas
    const canvasCount = await page.evaluate(() => document.querySelectorAll('#stageCanvas canvas').length);
    if (canvasCount === 0) issues.push('no hay canvas en #stageCanvas (renderer no se creó)');

    // 7) Verificar que el fallback se ocultó cuando el modelo cargó
    const fallbackHidden = await page.evaluate(() => document.getElementById('airiFallback').hidden);
    if (ready && !fallbackHidden) issues.push('fallback no se ocultó tras cargar el modelo');

    // 8) Probar el chat: enviar un mensaje
    await page.fill('#chatInput', 'hola');
    await page.press('#chatInput', 'Enter');
    await page.waitForTimeout(800);
    const chatHasResponse = await page.evaluate(() => {
      const msgs = document.querySelectorAll('#chatBody .airi-msg');
      return msgs.length >= 2; // user + assistant
    });
    if (!chatHasResponse) issues.push('el chat no generó respuesta');

    // 9) Verificar que no hay errores de consola
    issues.push(...errors.slice(0, 5).map(e => e));
  } catch (e) {
    issues.push('error de ejecución: ' + e.message);
  }

  const ok = issues.length === 0;
  console.log((ok ? 'PASS' : 'FAIL') + ' | Airi 3D + chat');
  if (!ok) issues.forEach(i => console.log('   - ' + i));
  await browser.close();
  process.exit(ok ? 0 : 1);
})();
