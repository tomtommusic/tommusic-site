const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text().slice(0, 200)); });
  await p.goto('http://localhost:8765/tonality/_eval/eval.html');
  const names = Object.keys(JSON.parse(fs.readFileSync('/home/claude/bt/truth.json'))).filter((_, i) => i % 5 === 0);
  const r = await p.evaluate(n => window.runEval(n, { ml: true, dsp: false, stream: true }), names);
  for (const x of r) console.log(x.name.padEnd(22), 'fichier : temps', (x.mlBeat * 100).toFixed(0).padStart(3), '% 1ers', (x.mlDown * 100).toFixed(0).padStart(3), '%', x.mlMs, 'ms | continu : temps', (x.stBeat * 100).toFixed(0).padStart(3), '% 1ers', (x.stDown * 100).toFixed(0).padStart(3), '%', x.stMs, 'ms');
  const avg = f => (100 * r.reduce((s, x) => s + x[f], 0) / r.length).toFixed(1);
  console.log('MOYENNE fichier', avg('mlBeat'), avg('mlDown'), '| continu', avg('stBeat'), avg('stDown'));
  await b.close();
})();
