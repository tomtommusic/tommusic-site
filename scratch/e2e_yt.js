const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Lecteur'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt.js', 'utf8') }));
  await c.route(/fonts\.googleapis|fonts\.gstatic|ytimg/, r => r.abort());
  const p = await c.newPage();
  const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const popP = c.waitForEvent('page');
  await p.click('.round');
  const pop = await popP; await pop.waitForLoadState();
  await p.waitForTimeout(2500);
  console.log('titre:', await p.inputValue('#f-title'), '/', await p.inputValue('#f-artist'), '| ph:', await p.textContent('#player-ph strong'));
  await p.click('#tp-down'); await p.click('#tp-down');
  await p.click('#activate');
  await p.waitForTimeout(2000);
  console.log('status:', await p.textContent('#src-status'));
  console.log('bannière lecteur:', await pop.textContent('#msg'));
  await p.waitForTimeout(20000);
  console.log(await p.textContent('#an-state'), '|', await p.textContent('#k-start'), '|', await p.textContent('#k-tr'), '|', await p.textContent('#time'));
  // saut à 45 s (modulation vers 49,5 s) puis écoute
  await p.evaluate(() => { window.__seekT = 44; });
  await pop.evaluate(() => window.TP.player.seekTo(44));
  await p.waitForTimeout(16000);
  console.log(await p.textContent('#an-state'), '|', await p.textContent('#mods'));
  // tempo
  await p.fill('#tempo', '80'); await p.dispatchEvent('#tempo', 'input'); await p.waitForTimeout(600);
  console.log('tempo note:', await p.textContent('#tempo-note'));
  // boucle
  await p.click('#set-a'); await p.waitForTimeout(2000); await p.click('#set-b'); await p.waitForTimeout(4000);
  console.log('boucle', await p.textContent('#pt-a'), await p.textContent('#pt-b'), 'temps', await p.textContent('#time'));
  await p.screenshot({ path: 'shot4.png', fullPage: true });
  await p.click('#save'); await p.waitForTimeout(300); console.log(await p.textContent('#status'));
  console.log('moteur', await p.evaluate(() => window.__tonality.ENGINE)); console.log('errors', errs);
  await b.close();
})();
