const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const names = Object.keys(JSON.parse(fs.readFileSync('/home/claude/bt/truth.json'))).filter((_, i) => i % (+process.argv[2] || 1) === 0);
  const all = [];
  for (let i = 0; i < names.length; i += 3) { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:8765/tonality/_eval/chords_eval.html'); all.push(...await p.evaluate(n => runChords(n), names.slice(i, i + 3))); await p.close(); process.stdout.write('.'); }
  fs.writeFileSync(process.argv[3] || 'chords_base.json', JSON.stringify(all));
  const g = {}; for (const x of all) { const k = x.name.match(/_(BN|Funk|Jazz|Rock|SS)/)[1]; (g[k] = g[k] || []).push(x); }
  const avg = (a, f) => (100 * a.reduce((s, x) => s + x[f], 0) / a.length).toFixed(1).padStart(5) + ' %';
  console.log();
  for (const [k, a] of Object.entries(g).concat([['TOUT', all]])) console.log(k.padEnd(6), String(a.length).padStart(3), '| brut', avg(a, 'raw'), '| grille', avg(a, 'tidy'));
  await b.close();
})();
