const { chromium, devices } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [name, opt] of [['iPhone', devices['iPhone 13']], ['ordi', { viewport: { width: 1360, height: 700 } }]]) {
    const c = await b.newContext(opt); await c.route(/fonts|youtube|ytimg/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('http://localhost:8765/tonality/?demo'); await p.setInputFiles('#file', 'Ma chanson test.wav');
    await p.waitForFunction(() => window.__tonality.ANA, null, { timeout: 30000 });
    if (name === 'ordi') await p.evaluate(() => document.querySelector('.foot').scrollIntoView()); else await p.evaluate(() => document.getElementById('player-box').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    if (name === 'iPhone') await p.tap('#q-play'); else await p.click('#q-play');
    await p.waitForTimeout(2500);
    console.log(name, '| ▶ principal caché', await p.evaluate(() => getComputedStyle(document.getElementById('ic-play')).display === 'none'), '| temps', await p.textContent('#time'), '| icône pause visible', await p.isVisible('#q-ic-pause'), '| erreurs', errs.filter(e => !/ERR_FAILED/.test(e)));
  }
  await b.close();
})();
