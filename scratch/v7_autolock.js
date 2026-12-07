const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const T = require('/home/claude/tommusic-site/tonality/_eval/truth_synth.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const name of ['batterie120', 'valse84', 'ballade76']) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/ms/.test(m.text())) console.log(m.text()); });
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
        if ((i / N) % 94 === 0) { PR.live(); await new Promise(r => setTimeout(r, 2500)); }
        const g = PR._grid(); if (lockAt == null && g && g.source === 'lock') lockAt = i / sr;
      }
      for (let k = 0; k < 40; k++) { PR.live(); await new Promise(r => setTimeout(r, 1000)); }
      const g = PR._grid(); if (!g) return { none: true };
      const downs = g.beats.filter((_, i) => g.pos[i] === 0);
      const hit = (ref, est) => ref.filter(t => est.some(e => Math.abs(e - t) < 0.07)).length / ref.length;
      const res = tr.beats.filter(t => t > 50 && t < 80).map(t => { const e = g.beats.reduce((a, x) => Math.abs(x - t) < Math.abs(a - t) ? x : a, 1e9); return Math.round((e - t) * 1000); }); const raw = PR._t.raw(); const rres = tr.beats.filter(t => t > 50 && t < raw.beats.slice(-1)[0]).map(t => { const e = raw.beats.reduce((a, x) => Math.abs(x - t) < Math.abs(a - t) ? x : a, 1e9); return Math.round((e - t) * 1000); }); console.log('grille-vrai (ms) 50-80 s:', res.join(' ')); console.log('dbg ms', JSON.stringify(window.__gdbg), 'truth', JSON.stringify(tr.beats.filter(t => t > 58 && t < 66).map(x => +x.toFixed(3)))); console.log('brut-vrai (ms):', rres.join(' ')); const miss = tr.beats.filter(t => !g.beats.some(e => Math.abs(e - t) < 0.07)); return { miss: miss.length + ' ' + miss.slice(0, 3).map(t => t.toFixed(1)) + '…' + miss.slice(-2).map(t => t.toFixed(1)), heard: +PR._t.raw().heard.toFixed(0), lastRaw: +PR._t.raw().beats.slice(-1)[0].toFixed(1), dur: +(L.length / sr).toFixed(0), lockAt: lockAt && +lockAt.toFixed(0), src: g.source, bpm: Math.round(60 / g.period), meter: g.meter, beats: hit(tr.beats, g.beats).toFixed(2), downs: hit(tr.downs, downs).toFixed(2) };
    })(); }, [name, T[name]]);
    console.log(name, JSON.stringify(r), errs);
    await p.close();
  }
  await b.close();
})();
