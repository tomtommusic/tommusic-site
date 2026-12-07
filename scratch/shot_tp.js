const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1360, height: 1000 } });
  await p.route(/fonts\.googleapis|fonts\.gstatic/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.setInputFiles('#file', 'Ma chanson test.wav');
  await p.waitForFunction(() => window.__tonality.ANA, null, { timeout: 30000 });
  await p.click('#play'); await p.waitForTimeout(800); await p.click('#tp-up'); await p.click('#tp-up'); await p.click('#tp-up');
  const card = await p.$('#tp-n'); const box = await (await card.evaluateHandle(e => e.closest('.card'))).asElement();
  await box.screenshot({ path: 'tp.png' });
  console.log('moteur', await p.evaluate(() => window.__tonality.ENGINE), '| case cochée', await p.isChecked('#o-voice'));
  await b.close();
})();
