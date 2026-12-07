const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text()));
  await p.goto('http://localhost:8765/tonality/_eval/cqt_test.html');
  const refs = [0, 12, 23, 24, 47, 48, 71, 72, 95, 96, 119, 120, 143].map((bin, i) => ({ bin, peakMagnitude: [38.211262, 32.11541, 27.398172, 27.019209, 19.373188, 19.105656, 13.699096, 13.50953, 9.686647, 9.552778, 6.849493, 6.754834, 4.843322][i] }));
  const r = await p.evaluate(x => tones(x), refs); for (const x of r) console.log('bin', String(x.bin).padStart(3), 'réf', x.ref.toFixed(3).padStart(8), 'JS', x.js.toFixed(3).padStart(8), 'écart', ((x.js / x.ref - 1) * 100).toFixed(2) + ' %');
  await b.close(); })();
