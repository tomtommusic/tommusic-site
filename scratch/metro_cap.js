const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Tonality'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt_q.js', 'utf8') }));
  await c.route(/fonts|ytimg/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); await p.click('.round'); await p.waitForTimeout(1500);
  await p.click('#play'); await p.waitForTimeout(300);
  const popP = c.waitForEvent('page'); await p.click('#activate'); const pop = await popP; await pop.waitForLoadState();
  pop.on('pageerror', e => errs.push('moteur: ' + e.message));
  await pop.click('#go'); await pop.waitForTimeout(1500); await p.bringToFront();
  console.log('avant détection :', await p.textContent('#m-bpm'), '|', await p.textContent('#m-bpm-s'));
  await p.waitForTimeout(16000);
  console.log('après 16 s d\'écoute :', await p.textContent('#m-bpm'), '|', await p.textContent('#m-bpm-s'));
  await p.click('#m-on');
  const n = await pop.evaluate(async () => { let n = 0; const o = ENG.click; ENG.click = (...a) => { n++; return o(...a); }; await new Promise(r => setTimeout(r, 4000)); ENG.click = o; return n; });
  console.log('clics joués par le moteur audio en 4 s :', n, '(attendu ≈ 8)');
  // aimant + boucle de 2 mesures
  await p.click('[data-snap="bar"]'); await p.click('[data-bars="2"]'); await p.waitForTimeout(300);
  console.log('boucle :', await p.textContent('#pt-a'), await p.textContent('#pt-b'), '|', await p.textContent('#loop-info'));
  await p.screenshot({ path: 'practice.png', fullPage: true });
  console.log('erreurs', errs);
  await b.close();
})();
