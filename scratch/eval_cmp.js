const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const model = process.argv[2] || null, step = +process.argv[3] || 1, out = process.argv[4] || 'cmp.json';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await p.goto('http://localhost:8765/tonality/_eval/eval.html');
  const names = Object.keys(JSON.parse(fs.readFileSync('/home/claude/bt/truth.json'))).filter((_, i) => i % step === 0);
  const all = [];
  for (let i = 0; i < names.length; i += 5) { all.push(...await p.evaluate(([n, m]) => window.runEval(n, { ml: true, model: m || undefined }), [names.slice(i, i + 5), model])); process.stdout.write('.'); }
  fs.writeFileSync(out, JSON.stringify(all));
  const g = {}; for (const x of all) { const k = x.name.match(/_(BN|Funk|Jazz|Rock|SS)/)[1]; (g[k] = g[k] || []).push(x); }
  const avg = (a, f) => (100 * a.reduce((s, x) => s + x[f], 0) / a.length).toFixed(1).padStart(5) + ' %';
  console.log('\n' + (model || 'small0'));
  for (const [k, a] of Object.entries(g).concat([['TOUT', all]])) console.log(k.padEnd(6), String(a.length).padStart(3), '| temps', avg(a, 'mlBeat'), '| 1ers', avg(a, 'mlDown'), '|', Math.round(a.reduce((s, x) => s + x.mlMs, 0) / a.length), 'ms/piste');
  await b.close();
})();
