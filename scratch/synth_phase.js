const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const T = require('/home/claude/tommusic-site/tonality/_eval/truth_synth.json');
(async () => {
  for (const k of Object.keys(T)) {
    const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
    const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    await p.route(/fonts|youtube|ytimg/, r => r.abort());
    await p.goto('http://localhost:8765/tonality/?demo');
    await p.setInputFiles('#file', '/home/claude/tommusic-site/tonality/_eval/synth/' + k + '.wav');
    await p.waitForFunction(() => PR._grid() && PR._grid().source === 'lock', null, { timeout: 240000 });
    const r = await p.evaluate(t => { const g = PR._grid(); let ok = 0, n = 0; for (const d of t.downs) { let bi = 0; for (let i = 0; i < g.beats.length; i++) if (Math.abs(g.beats[i] - d) < Math.abs(g.beats[bi] - d)) bi = i; if (Math.abs(g.beats[bi] - d) < 0.1) { n++; ok += g.pos[bi] === 0; } } return [ok, n, g.meter]; }, T[k]);
    console.log(k, r); await b.close();
  }
})();
