const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Tonality'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt.js', 'utf8') }));
  await c.route(/fonts\.googleapis|fonts\.gstatic|ytimg/, r => r.abort());
  const p = await c.newPage();
  const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  await p.click('.round'); await p.waitForTimeout(1500);
  console.log('titre:', await p.inputValue('#f-title'), '/', await p.inputValue('#f-artist'), '| placeholder caché:', await p.isHidden('#player-ph'));
  await p.click('#play'); await p.waitForTimeout(800);
  await p.click('#tp-up'); await p.click('#tp-up');
  const popP = c.waitForEvent('page'); await p.click('#activate'); const pop = await popP; await pop.waitForLoadState();
  pop.on('console', m => errs.push('moteur: ' + m.text())); pop.on('pageerror', e => errs.push('moteur pageerror: ' + e.message));
  console.log('status main:', await p.textContent('#src-status'));
  await pop.click('#go'); await pop.waitForTimeout(2500);
  console.log('moteur:', await pop.textContent('#title'), '|', await pop.textContent('#msg'), '| params', JSON.stringify(await pop.evaluate(() => window.ENG.params)), '| kind', await pop.evaluate(() => window.ENG.kind));
  console.log('status main:', await p.textContent('#src-status'));
  await p.bringToFront();
  await p.waitForTimeout(18000);
  console.log(await p.textContent('#an-state'), '|', await p.textContent('#k-start'), '|', await p.textContent('#k-tr'), '|', await p.textContent('#time'));
  // changement de transposition pendant que c'est actif
  await p.click('#tp-up'); await p.waitForTimeout(300);
  console.log('params après +1:', JSON.stringify(await pop.evaluate(() => window.ENG.params)));
  await p.click('#o-voice'); await p.waitForTimeout(200);
  console.log('params voix décochée:', JSON.stringify(await pop.evaluate(() => window.ENG.params)));
  await p.screenshot({ path: 'shot5.png', fullPage: true });
  // fermer le moteur : la page doit le voir
  await pop.close(); await p.waitForTimeout(1500);
  console.log('après fermeture:', await p.textContent('#src-status'), '| bouton Activer visible:', await p.isVisible('#activate'));
  console.log('errors', errs);
  await b.close();
})();
