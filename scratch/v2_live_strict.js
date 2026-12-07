const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const T = require('/home/claude/tommusic-site/tonality/_eval/truth.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const names = Object.keys(T).filter((_, i) => i % 3 === 1);
  let tot = { flips: 0, n: 0, downsF: 0, beatsF: 0, octave: 0 };
  for (const name of names) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route(/fonts|youtube|ytimg/, r => r.abort());
    await p.goto('http://localhost:8765/tonality/?demo');
    await p.evaluate(() => window.__strict = true);
    const r = await p.evaluate(async tr => {
      const ab = await (await fetch('/tonality/_eval/audio/' + tr.wav.split('/').pop())).arrayBuffer(), oc = new OfflineAudioContext(1, 1, 48000), buf = await oc.decodeAudioData(ab);
      const L = buf.getChannelData(0), sr = buf.sampleRate, N = 4096, snaps = [];
      const snap = () => { const g = PR._grid(); if (!g) return; const d = g.beats.filter((_, i) => g.pos[i] === 0); snaps.push({ period: g.period, meter: g.meter, d }); };
      let lastMLV = null;
      for (let i = 0; i + N < L.length; i += N) {
        PR.push(L.slice(i, i + N), i / sr, 1, sr);
        if ((i / N) % 94 === 0) { PR.live(); await new Promise(r => setTimeout(r, 2500)); }
        if ((i / N) % 94 === 93) { const g = PR._grid(); if (g && g !== lastMLV) { lastMLV = g; snap(); } }
      }
      for (let k = 0; k < 40; k++) { PR.live(); await new Promise(r => setTimeout(r, 250)); }
      snap(); PR._t.run(); await PR._t.finish(); snap();
      // changements d'avis : entre deux grilles successives, part des « 1 » (dans la zone commune entendue) qui ont bougé
      let flips = 0, oct = 0;
      for (let k = 1; k < snaps.length; k++) {
        const a = snaps[k - 1], c = snaps[k]; if (c.period / a.period > 1.4 || c.period / a.period < 0.7) oct++;
        const common = a.d.filter(t => t > 2 && t < tr.beats[tr.beats.length - 1]);
        const moved = common.filter(t => !c.d.some(e => Math.abs(e - t) < 0.07)).length; if (common.length && moved / common.length > 0.3) flips++;
      }
      const g = PR._grid(), downs = g.beats.filter((_, i) => g.pos[i] === 0), last = tr.beats[tr.beats.length - 1];
      const F = (est, ref) => { est = est.filter(t => t >= ref[0] - 0.1 && t <= ref[ref.length - 1] + 0.1); const hit = ref.filter(t => est.some(e => Math.abs(e - t) < 0.07)).length; const pr = hit / est.length, rc = hit / ref.length; return pr + rc ? 2 * pr * rc / (pr + rc) : 0; };
      return { snaps: snaps.length, flips, oct, src: g.source, beatsF: F(g.beats, tr.beats), downsF: F(downs, tr.downs), meter: g.meter, truthMeter: tr.meter };
    }, T[name]);
    tot.n++; tot.flips += r.flips; tot.octave += r.oct; tot.downsF += r.downsF; tot.beatsF += r.beatsF;
    console.log(name, JSON.stringify(r), errs);
    await p.close();
  }
  console.log('TOTAL', tot.n, 'pistes · changements du 1 :', tot.flips, '· changements de vitesse :', tot.octave, '· temps', (tot.beatsF / tot.n * 100).toFixed(1), '% · premiers temps', (tot.downsF / tot.n * 100).toFixed(1), '%');
  await b.close();
})();
