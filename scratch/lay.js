const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const W = +process.argv[2] || 1440, out = process.argv[3] || 'lay.png';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: W, height: 900 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt_q.js', 'utf8') }));
  await c.route(/fonts|ytimg/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=SiJie3Z7DG8'); await p.click('.round'); await p.waitForTimeout(2000);
  // grille verrouillée de démonstration
  await p.evaluate(() => { const beats = []; for (let t = 0.4; t < 250; t += 0.4959) beats.push(t); PR.load({ ml: { beats, downs: beats.filter((_, i) => i % 4 === 0), heard: 250, done: true } }); DUR = 254; renderAll(); });
  await p.waitForTimeout(800);
  await p.screenshot({ path: out, fullPage: true });
  console.log(await p.evaluate(() => document.body.scrollHeight), errs);
  await b.close();
})();
