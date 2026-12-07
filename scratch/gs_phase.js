const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
const T = require('/home/claude/tommusic-site/tonality/_eval/truth.json'), ML = require('/home/claude/tommusic-site/tonality/_eval/beats_ml.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo'); await p.waitForTimeout(800);
  let ok = 0, tot = 0, songs = 0, bad = [];
  for (const k of Object.keys(ML)) {
    const noise = +process.argv[2] || 0;
    const r = await p.evaluate(([m, t, noise]) => {
      let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const downs = m.downs.map(d => { if (R() < noise) { const i = m.beats.reduce((bi, x, j) => Math.abs(x - d) < Math.abs(m.beats[bi] - d) ? j : bi, 0); const j = Math.min(m.beats.length - 1, Math.max(0, i + (R() < .5 ? 1 : -1))); return m.beats[j]; } return d; });
      PR.load({ ml: { beats: m.beats, downs, done: true, heard: 99 } });
      const g = PR._grid(); if (!g) return null;
      let ok = 0, n = 0;
      for (const d of t.downs) { let bi = 0; for (let i = 0; i < g.beats.length; i++) if (Math.abs(g.beats[i] - d) < Math.abs(g.beats[bi] - d)) bi = i; if (Math.abs(g.beats[bi] - d) < 0.1) { n++; ok += g.pos[bi] === 0; } }
      return [ok, n, downs.filter((d, i) => d !== m.downs[i]).length, m.downs.length];
    }, [ML[k], T[k], noise]);
    if (!r) continue; ok += r[0]; tot += r[1]; songs++; if (r[0] < r[1] * 0.9) bad.push(k + ' ' + r.join('/')); if (songs < 3) console.log(r);
  }
  console.log('1ers temps corrects', (ok / tot * 100).toFixed(1), '%', songs, 'pistes; faibles:', bad.join(', '));
  await b.close();
})();
