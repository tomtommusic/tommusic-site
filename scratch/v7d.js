const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const T = require('/home/claude/tommusic-site/tonality/_eval/truth_synth.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const name of ['batterie120', ]) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => console.log(m.text()));
    await p.route(/fonts|youtube|ytimg/, r => r.abort());
    await p.goto('http://localhost:8765/tonality/?demo');
    const r = await p.evaluate(async ([name, tr0]) => { let tr = tr0; return (async () => {
      const ab = await (await fetch(`/tonality/_eval/synth/${name}.wav`)).arrayBuffer(), oc = new OfflineAudioContext(1, 1, 48000), buf = await oc.decodeAudioData(ab);
      const L0 = buf.getChannelData(0), sr = buf.sampleRate, N = 4096; let lockAt = null;
      // répétition sans couture : de la 1re à la dernière mesure complète
      const d0 = tr.downs[0], d1 = tr.downs[tr.downs.length - 1], a0 = Math.round(d0 * sr), seg = Math.round((d1 - d0) * sr);
      const L = new Float32Array(sr * 100); for (let i = 0; i < L.length; i++) L[i] = L0[a0 + (i % seg)];
      const per = seg / sr, bt = [], dn = []; for (let k = 0; k < 6; k++) { for (const t of tr.beats) if (t >= d0 && t < d1) bt.push(t - d0 + k * per); for (const t of tr.downs) if (t >= d0 && t < d1) dn.push(t - d0 + k * per); }
      tr = { beats: bt.filter(t => t < 100), downs: dn.filter(t => t < 100) };
      for (let i = 0; i + N < L.length; i += N) {
        PR.push(L.slice(i, i + N), i / sr, 1, sr);
        if ((i / N) % 94 === 0) { PR.live(); await new Promise(r => setTimeout(r, 2500)); const st = PR._stab(); console.log('STAB', i / sr | 0, JSON.stringify(Object.assign({}, st, { sig: st.sig && st.sig.downs.length }))); }
        const g = PR._grid(); if (lockAt == null && g && g.source === 'lock') lockAt = i / sr;
      }
      for (let k = 0; k < 30 && !(PR._grid() && PR._grid().source === 'lock'); k++) { PR.live(); await new Promise(r => setTimeout(r, 1000)); }
      const g = PR._grid(); if (!g) return { none: true };
      const downs = g.beats.filter((_, i) => g.pos[i] === 0);
      const hit = (ref, est) => ref.filter(t => est.some(e => Math.abs(e - t) < 0.07)).length / ref.length;
      return { dur: +(L.length / sr).toFixed(0), lockAt: lockAt && +lockAt.toFixed(0), src: g.source, bpm: Math.round(60 / g.period), meter: g.meter, beats: hit(tr.beats, g.beats).toFixed(2), downs: hit(tr.downs, downs).toFixed(2) };
    })(); }, [name, T[name]]);
    console.log(name, JSON.stringify(r), errs);
    await p.close();
  }
  await b.close();
})();
