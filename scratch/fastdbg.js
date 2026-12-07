const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.goto('http://localhost:8765/tonality/_eval/fast.html');
  for (const r of [1, 2]) console.log(r, await p.evaluate(async r => { const c = await capture('audio/00_BN1-129-Eb_comp_mic.wav', r); const a = new Audio('audio/00_BN1-129-Eb_comp_mic.wav'); await new Promise(x => a.onloadedmetadata = x); return { dur: a.duration, cap: (c.x.length - c.i0) / c.sr, lead: c.i0 / c.sr }; }, r));
  await b.close();
})();
