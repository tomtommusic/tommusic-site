const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 1340, height: 820 } }); await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?lang=en'); await p.waitForTimeout(800);
  await p.screenshot({ path: 'empty.png' }); await b.close();
})();
