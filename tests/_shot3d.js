/** Captura temporal del widget 3D para revisión visual. */
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  const url = process.env.GALAX_TEST_URL || 'https://galanespacial.github.io/GALAX-PC-REPAIR/docs/galax_preview.html';
  await page.goto(url, { waitUntil: 'load' });
  await page.click('#assistantBtn');
  await page.waitForFunction(() => window.__AIRI_READY === true, { timeout: 20000 });
  await page.waitForTimeout(500);
  const panel = await page.locator('#chatPanel').boundingBox();
  const stage = page.locator('.sanara-stage');
  await page.screenshot({ path: 'tests/_airi_idle.png', clip: panel });
  await stage.screenshot({ path: 'tests/_stage_idle.png' });
  await page.evaluate(() => window.__AIRI.wave(600000));
  await page.waitForTimeout(900);
  await stage.screenshot({ path: 'tests/_stage_wave_default.png' });
  for (const [name, up, low] of [['a', 2.15, 2.4], ['b', 2.35, 2.9], ['c', 1.9, 2.8]]) {
    await page.evaluate(([u, l]) => window.__AIRI.setWavePose(u, l), [up, low]);
    await page.waitForTimeout(450);
    await stage.screenshot({ path: `tests/_stage_wave_${name}.png` });
  }
  const info = await page.evaluate(() => ({
    cam: window.__AIRI.camera.position.toArray().map(v => +v.toFixed(2)),
    stage: [document.getElementById('sanaraCanvas').clientWidth, document.getElementById('sanaraCanvas').clientHeight],
    hand: (() => { const b = window.__AIRI.bones.hand_l; const v = new b.position.constructor(); b.getWorldPosition(v); return [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; })(),
  }));
  console.log(JSON.stringify({ errors, info }));
  await browser.close();
})();
