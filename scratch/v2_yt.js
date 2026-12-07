const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1300 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt_q.js', 'utf8') }));
  await c.route(/fonts|ytimg/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=SiJie3Z7DG8'); await p.click('.round'); await p.waitForTimeout(2000);
  console.log('avant:', await p.isVisible('#m-analyze'), '|', await p.textContent('#m-ana-n'), '|', await p.textContent('#bars-empty'));
  await p.evaluate(() => { CAP = { engine: true, sr: 0 }; });
  await p.evaluate(() => { const yp = ytp(); yp.seekTo(20, true); });
  await p.click('#m-analyze'); await p.waitForTimeout(3000);
  console.log('pendant:', await p.textContent('#m-prog-t'), '|', await p.textContent('#m-ana-n'), '| pos', await p.evaluate(() => P.time().toFixed(1)), 'joue', await p.evaluate(() => P.playing()));
  await p.screenshot({ path: 'v2_yt.png', clip: { x: 200, y: 700, width: 1160, height: 600 } });
  await p.click('#m-cancel'); await p.waitForTimeout(500);
  console.log('arrêt:', await p.isVisible('#m-analyze'), errs);
  await b.close();
})();
