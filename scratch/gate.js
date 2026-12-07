const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt.js', 'utf8') }));
  await c.route(/fonts\.googleapis|fonts\.gstatic|ytimg/, r => r.abort());
  const p = await c.newPage(); const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); await p.keyboard.press('Enter');
  await p.waitForTimeout(2500);
  const pl = () => p.evaluate(() => { const a=document.querySelector('#player-box audio, audio'); return a ? a.paused : 'none'; });
  await p.evaluate(() => document.querySelector('audio').play());   // comme un clic dans la vidéo YouTube
  await p.waitForTimeout(600);
  console.log('clic dans la vidéo -> en pause ?', await pl(), '|', await p.textContent('#src-status'), '| nudge', await p.evaluate(() => document.getElementById('activate').className));
  const popP = c.waitForEvent('page', { timeout: 4000 }).catch(() => null);
  await p.click('body', { position: { x: 5, y: 5 } }); await p.keyboard.press(' ');
  const pop = await popP; console.log('espace -> moteur ouvert ?', !!pop, pop && pop.url(), '| en pause ?', await pl());
  console.log(errs); await b.close();
})();
