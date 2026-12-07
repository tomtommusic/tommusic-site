const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const truth = require('/home/claude/tommusic-site/tonality/_eval/truth_synth.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const name of Object.keys(truth)) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route(/fonts|youtube|ytimg/, r => r.abort());
    await p.goto('http://localhost:8765/tonality/?demo');
    await p.setInputFiles('#file', `/home/claude/tommusic-site/tonality/_eval/synth/${name}.wav`);
    const t0 = Date.now(); const seen = new Set();
    for (;;) { const s = await p.textContent('#m-bpm-s'); if (!seen.has(s)) { seen.add(s); } const g = await p.evaluate(() => { const g = PR._grid(); return g && g.source; }); if (g === 'ml' || Date.now() - t0 > 60000) break; await p.waitForTimeout(300); }
    const r = await p.evaluate(tr => {
      const g = PR._grid(); const downs = []; for (let i = 0; i < g.beats.length; i++) { const pos = g.pos ? g.pos[i] : ((i - g.down) % g.meter + g.meter) % g.meter; if (pos === 0) downs.push(g.beats[i]); }
      const hit = (ref, est) => ref.filter(t => est.some(e => Math.abs(e - t) < 0.07)).length / ref.length;
      const last = tr.beats[tr.beats.length - 1];
      return { source: g.source, meter: g.meter, bpm: Math.round(60 / g.period), beats: hit(tr.beats, g.beats), downs: hit(tr.downs, downs.filter(t => t <= last + 0.1)), fauxDowns: downs.filter(t => t <= last + .1 && !tr.downs.some(e => Math.abs(e - t) < .07)).length };
    }, truth[name]);
    console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + 's', JSON.stringify(r), [...seen].join(' / '), errs);
    await p.close();
  }
  await b.close();
})();
