const { chromium, devices } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ ...devices['iPhone 13'] });
  await c.route(/fonts\.googleapis|fonts\.gstatic|ytimg|youtube/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  console.log('barre avant source:', await p.isVisible('#qbar'));
  await p.setInputFiles('#file', 'Ma chanson test.wav');
  await p.waitForFunction(() => window.__tonality.ANA, null, { timeout: 30000 });
  await p.evaluate(() => document.getElementById('player-box').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  console.log('barre près du lecteur:', await p.isVisible('#qbar'));
  await p.tap('#q-play'); await p.waitForTimeout(800); await p.tap('#q-up'); await p.tap('#q-up'); await p.tap('#q-up');
  console.log('barre:', await p.textContent('#q-n'), '|', await p.textContent('#q-k'), '| ST app:', await p.evaluate(() => window.__tonality.ST), '| grand chiffre:', await p.textContent('#tp-n'));
  await p.screenshot({ path: 'm2.png' });
  await p.evaluate(() => document.getElementById('tp-n').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  console.log('barre quand la carte est visible:', await p.isVisible('#qbar'));
  await p.tap('#q-zero').catch(() => {});
  console.log('errors', errs);
  // ordinateur : barre cachée en haut de page
  const d = await b.newPage({ viewport: { width: 1360, height: 900 } }); await d.route(/fonts|youtube|ytimg/, r => r.abort());
  await d.goto('http://localhost:8765/tonality/?demo'); await d.setInputFiles('#file', 'Ma chanson test.wav'); await d.waitForTimeout(1500);
  console.log('ordi en haut:', await d.isVisible('#qbar'));
  await d.evaluate(() => document.querySelector('.foot').scrollIntoView()); await d.waitForTimeout(300);
  console.log('ordi en bas de page:', await d.isVisible('#qbar'));
  await b.close();
})();
