const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
const tb = JSON.parse(fs.readFileSync('batterie_long.json', 'utf8')), truth = { beats: tb, downs: tb.filter((_, i) => i % 4 === 0) };
const DELAY = +process.argv[2] || 0;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Tonality'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt_q.js', 'utf8') }));
  await c.route(/fonts|ytimg/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); await p.click('.round'); await p.waitForTimeout(1500);
  const popP = c.waitForEvent('page'); await p.click('#activate'); const pop = await popP; await pop.waitForLoadState();
  pop.on('pageerror', e => errs.push('moteur: ' + e.message));
  await pop.click('#go'); await pop.waitForTimeout(1500);
  if (DELAY) await pop.evaluate(d => { const set = Object.getOwnPropertyDescriptor(window.ENG, 'onChunk'); let f = ENG.onChunk; Object.defineProperty(ENG, 'onChunk', { get: () => f && ((...a) => setTimeout(() => f(...a), d + Math.random() * 30)), set: v => f = v }); }, DELAY);
  await p.bringToFront();
  await p.evaluate(() => { P.seek(0); P.play(); });
  await p.waitForFunction(() => PR._grid() && PR._grid().source === 'lock', null, { timeout: 400000 });
  const lockT = await p.evaluate(() => P.time()); const r = await p.evaluate(([tr0, lim]) => { const tr = { beats: tr0.beats.filter(t => t < lim), downs: tr0.downs.filter(t => t < lim) };
    const g = PR._grid(), errs = [];
    for (const t of tr.beats) { const i = g.beats.reduce((bi, x, k) => Math.abs(x - t) < Math.abs(g.beats[bi] - t) ? k : bi, 0); errs.push(g.beats[i] - t); }
    errs.sort((a, b) => a - b);
    const downs = g.beats.filter((_, i) => g.pos[i] === 0), dh = tr.downs.filter(t => downs.some(e => Math.abs(e - t) < 0.07)).length / tr.downs.length;
    return { bpm: +(60 / g.period).toFixed(1), meter: g.meter, decalageMedianMs: Math.round(errs[errs.length >> 1] * 1000), dispersionMs: Math.round((errs[Math.floor(errs.length * .9)] - errs[Math.floor(errs.length * .1)]) * 1000), downs: dh.toFixed(2) };
  }, [truth, lockT - 3]);
  console.log('verrouillé à', lockT.toFixed(0), 's de lecture →', JSON.stringify(r), errs);
  await b.close();
})();
