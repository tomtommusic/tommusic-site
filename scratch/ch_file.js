const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const f = process.argv[2], out = process.argv[3] || 'ch.png';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 1340, height: 1000 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') errs.push(m.text()); });
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.setInputFiles('#file', f);
  const t0 = Date.now();
  await p.waitForFunction(() => window.CH && CH.has(), null, { timeout: 240000 });
  console.log('accords en', ((Date.now() - t0) / 1000).toFixed(0), 's');
  const r = await p.evaluate(() => [...document.querySelectorAll('#bars .bar')].slice(0, 24).map(c => (c.querySelector('.sec') ? '[' + c.querySelector('.sec').textContent + ']' : '') + (c.querySelector('.chd') || {}).textContent).join(' | '));
  console.log(r);
  await p.waitForTimeout(2500); const el = await p.$('#loop-card'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  await el.screenshot({ path: out });
  console.log(errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)));
  await b.close();
})();
