const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); let n = 0; p.on('pageerror', e => { if (n++ < 2) console.log('ERR', e.stack.slice(0, 600)); });
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.setInputFiles('#file', process.argv[2]); await p.waitForTimeout(4000);
  await p.click('#play'); await p.waitForTimeout(800);
  await p.evaluate(() => { const r = document.getElementById('tempo'); r.value = 75; r.dispatchEvent(new Event('input')); }); await p.waitForTimeout(500);
  console.log('rate', await p.evaluate(() => [media.playbackRate, TEMPO]), 'errs', n);
  await b.close();
})();
