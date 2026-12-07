const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo&lang=fr');
  await p.setInputFiles('#file', '/home/claude/tommusic-site/tonality/_test.wav');
  await p.waitForFunction(() => window.__tonality.ANA, null, { timeout: 30000 }); await p.waitForTimeout(400);
  await p.click('#play'); await p.waitForTimeout(3000);
  await p.click('[data-snap="bar"]'); await p.click('[data-bars="1"]'); await p.check('#o-countin'); await p.click('#m-on');
  console.log('boucle', await p.textContent('#pt-a'), await p.textContent('#pt-b'), '|', await p.textContent('#loop-info'));
  // suivre l'état pendant 6 s : on doit voir une pause (décompte) puis une reprise au point A
  const trace = [];
  for (let i = 0; i < 30; i++) { trace.push(await p.evaluate(() => (P.playing() ? '▶' : '⏸') + P.time().toFixed(2))); await p.waitForTimeout(200); }
  console.log(trace.join(' '));
  await p.evaluate(() => document.getElementById('loop-card').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'fr_tools.png' });
  console.log('erreurs', errs);
  await b.close();
})();
