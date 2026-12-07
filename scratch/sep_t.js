const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: (process.argv[2] === 'gpu' ? ['--enable-unsafe-webgpu', '--use-angle=swiftshader', '--enable-features=Vulkan'] : []) });
  const p = await b.newPage(); p.on('console', m => console.log('console', m.type(), m.text().slice(0, 300))); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/tonality/_eval/sep_test.html');
  console.log('gpu?', await p.evaluate(async () => !!navigator.gpu && !!(await navigator.gpu.requestAdapter())));
  const t = Date.now();
  const r = await p.evaluate(c => runSep(c), process.argv[2] !== 'gpu');
  console.log(JSON.stringify(r).slice(0, 600), ((Date.now() - t) / 1000).toFixed(0) + ' s');
  if (!r.err) { const st = await p.evaluate(() => window.__stems.map(s => Array.from(s))); fs.writeFileSync('/home/claude/sep/js_stems.json', JSON.stringify(st)); }
  await b.close();
})();
