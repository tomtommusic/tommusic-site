const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage();
  await p.goto('http://localhost:8765/tonality/_eval/eval.html');
  const names = Object.keys(JSON.parse(fs.readFileSync('/home/claude/bt/truth.json')));
  const all = [];
  for (let i = 0; i < names.length; i += 10) all.push(...await p.evaluate(n => window.runEval(n, { ml: true }), names.slice(i, i + 10)));
  fs.writeFileSync('eval_res.json', JSON.stringify(all));
  const g = {}; for (const x of all) { const k = x.name.match(/_(BN|Funk|Jazz|Rock|SS)/)[1]; (g[k] = g[k] || []).push(x); }
  const avg = (a, f) => (100 * a.reduce((s, x) => s + x[f], 0) / a.length).toFixed(0).padStart(3) + ' %';
  console.log('style   pistes | DSP temps  DSP 1ers | Beat This temps  1ers | ms/piste');
  for (const [k, a] of Object.entries(g).concat([['TOUT', all]])) console.log(k.padEnd(7), String(a.length).padStart(5), ' |', avg(a, 'dspBeat'), '   ', avg(a, 'dspDown'), ' |', avg(a, 'mlBeat'), '      ', avg(a, 'mlDown'), ' |', Math.round(a.reduce((s, x) => s + x.mlMs, 0) / a.length));
  await b.close();
})();
