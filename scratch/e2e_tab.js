const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Source test'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  const src = await c.newPage(); await src.goto('http://localhost:8765/tonality/_source-test.html');
  await src.evaluate(() => document.getElementById('a').play());
  const p = await c.newPage();
  const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.route(/fonts\.googleapis|fonts\.gstatic/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.click('#other-tab');
  await p.click('#tp-up');
  await p.waitForTimeout(1500); await p.click('#activate');
  await p.waitForTimeout(4000);
  console.log('src-status:', await p.textContent('#src-status'));
  for (let i = 0; i < 5; i++) { await p.waitForTimeout(8000); console.log(await p.textContent('#live-text'), '|', await p.textContent('#an-state'), '|', await p.textContent('#k-start').catch(()=>'')); }
  await p.screenshot({ path: 'shot3.png', fullPage: true });
  console.log(JSON.stringify(await p.evaluate(() => window.__tonality.shownAnalysis())));
  console.log('moteur', await p.evaluate(() => window.__tonality.ENGINE)); console.log('errors', errs);
  await b.close();
})();
