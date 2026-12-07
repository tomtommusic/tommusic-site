const { chromium, devices } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const c = await b.newContext({ ...devices['iPhone 13'], });
  await c.route(/fonts\.googleapis|fonts\.gstatic|ytimg|youtube/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.screenshot({ path: 'm0.png', fullPage: true });
  await p.setInputFiles('#file', 'Ma chanson test.wav');
  await p.waitForFunction(() => window.__tonality.ANA, null, { timeout: 30000 });
  await p.tap('#play'); await p.waitForTimeout(1000); await p.tap('#tp-up'); await p.tap('#tp-up');
  await p.screenshot({ path: 'm1.png', fullPage: true });
  console.log('moteur', await p.evaluate(() => window.__tonality.ENGINE), 'largeur doc', await p.evaluate(() => document.documentElement.scrollWidth), 'errors', errs);
  await b.close();
})();
