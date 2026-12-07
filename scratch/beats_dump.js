const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const names = Object.keys(JSON.parse(fs.readFileSync('/home/claude/bt/truth.json'))), out = {};
  for (let i = 0; i < names.length; i += 5) { const p = await b.newPage(); await p.goto('http://localhost:8765/tonality/_eval/beats_dump.html'); Object.assign(out, await p.evaluate(n => dump(n), names.slice(i, i + 5))); await p.close(); process.stdout.write('.'); }
  fs.writeFileSync('/home/claude/cm_eval/beats_ml.json', JSON.stringify(out)); await b.close(); })();
