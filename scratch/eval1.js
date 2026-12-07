const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.text().slice(0, 200)); });
  await p.goto('http://localhost:8765/tonality/_eval/eval.html');
  const names = Object.keys(JSON.parse(fs.readFileSync('/home/claude/bt/truth.json'))).slice(0, +(process.argv[2] || 3));
  const r = await p.evaluate(n => window.runEval(n, { ml: true }), names);
  for (const x of r) console.log(x.name.padEnd(22), 'DSP temps', (x.dspBeat * 100).toFixed(0).padStart(3), '% 1ers', (x.dspDown * 100).toFixed(0).padStart(3), '% | Beat This temps', (x.mlBeat * 100).toFixed(0).padStart(3), '% 1ers', (x.mlDown * 100).toFixed(0).padStart(3), '%', x.mlMs, 'ms');
  await b.close();
})();
