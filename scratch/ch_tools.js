const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const c = await b.newContext({ viewport: { width: 1340, height: 1100 } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.setInputFiles('#file', process.argv[2]);
  await p.waitForFunction(() => window.CH && CH.has(), null, { timeout: 240000 }); await p.waitForTimeout(2000);
  const row = () => p.evaluate(() => { PR._ruler(); return [...document.querySelectorAll('#bars .bar')].slice(0, 12).map(c => { const h = c.querySelector('.chd'); return h ? (h.textContent || '·') + (h.classList.contains('edited') ? '✎' : '') : '?'; }).join(' | '); });
  console.log('allégée     ', await row());
  // corriger la mesure 5
  await p.click('#ch-edit');
  await p.click('#bars .bar[data-k="4"]'); await p.waitForTimeout(300);
  await p.fill('.ch-editor input', 'D G'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  console.log('mesure 5 → D G', await row());
  await p.click('#bars .bar[data-k="6"]'); await p.waitForTimeout(300);
  await p.fill('.ch-editor input', 'Zz9'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  console.log('erreur :', await p.textContent('.ch-editor .status'));
  await p.keyboard.press('Escape');
  await p.click('#ch-edit');
  const el = await p.$('#bars-card'); await el.screenshot({ path: 'ch_tools.png' });
  // options
  await p.click('.ch-opts summary'); await p.selectOption('#ch-vocab', 'simple'); await p.waitForTimeout(3000);
  console.log('vocab simple', await row());
  await p.selectOption('#ch-vocab', 'sept'); await p.waitForTimeout(3000);
  // impression
  const [pop] = await Promise.all([c.waitForEvent('page'), p.click('#ch-print')]);
  await pop.waitForLoadState(); await pop.evaluate(() => { window.print = () => {}; });
  await pop.setViewportSize({ width: 900, height: 700 }); await pop.screenshot({ path: 'ch_print.png' });
  console.log('impression :', (await pop.title()), '|', (await pop.$$eval('.row', r => r.length)), 'rangées');
  console.log(errs); await b.close();
})();
