const E = require('./engine_test.js'), fs = require('fs');
const cfg = JSON.parse(fs.readFileSync('/home/claude/ext2/EzraCerpac_solotrace/server/solotrace/resources/chordmini/config.json')), V = cfg.chordVocab, fd = cfg.frameDuration;
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QM = { min: 'min', '': 'maj', maj: 'maj', '7': '7', maj7: 'maj7', min7: 'm7', dim: 'dim', hdim7: 'm7b5', sus4: 'sus4', sus2: 'sus2', min6: 'm6', maj6: '6', dim7: 'dim7', aug: 'aug' };
const VI = {}; V.forEach((v, i) => { if (v === 'N' || v === 'X') return; const [r, q] = v.split(':'); const pc = (PC[r[0]] + (r[1] === '#' ? 1 : 0)) % 12; VI[pc + ':' + (QM[q || ''] || q)] = i; });
const NIDX = V.indexOf('N');
const T = JSON.parse(fs.readFileSync('/home/claude/bt/truth.json')), CT = JSON.parse(fs.readFileSync('/home/claude/tommusic-site/tonality/_eval/chords_truth.json')), BM = JSON.parse(fs.readFileSync('beats_ml.json'));
const score = (pred, truth) => { let ok = 0, tot = 0; for (const [a, b, c] of truth) { if (!c) continue; for (let t = a + 0.025; t < b; t += 0.05) { tot++; const p = pred(t); if (p && p.r === c[0] && p.m === c[1]) ok++; } } return tot ? ok / tot : 0; };
(async () => {
  var res0 = 0; const MODE = 'prob', GRID = []; for (const w of [0.1, 0.15, 0.25, 0.4]) for (const lam of [2.2, 3.2, 4.5]) for (const bassW of [0.12, 0.25, 0.4]) GRID.push({ w, lam, bassW });
  const res = {}; const W = GRID.map((_, i) => i); W.forEach(i => res[i] = []);
  for (const name of Object.keys(T)) {
    const y = new Float32Array(fs.readFileSync('d/' + name + '.y').buffer.slice(0)), lg = new Float32Array(fs.readFileSync('d/' + name + '.lg').buffer.slice(0)), F = lg.length / 170;
    const feat = await E.extract(y);
    const { beats, downs } = BM[name];
    // probabilités ChordMini par temps (moyenne des logits sur le temps → softmax)
    const P = beats.map((b, i) => { const e = i + 1 < beats.length ? beats[i + 1] : b + 0.5; const i0 = Math.min(F - 1, Math.floor(b / fd)), i1 = Math.min(F, Math.max(i0 + 1, Math.floor(e / fd))); const m = new Float64Array(170); for (let f = i0; f < i1; f++) for (let k = 0; k < 170; k++) m[k] += lg[f * 170 + k] / (i1 - i0); let mx = -1e9; for (const v of m) mx = Math.max(mx, v); let s = 0; for (let k = 0; k < 170; k++) { m[k] = Math.exp(m[k] - mx); s += m[k]; } for (let k = 0; k < 170; k++) m[k] /= s; return m; });
    const di = downs.map(t => beats.reduce((bi, b, i) => Math.abs(b - t) < Math.abs(beats[bi] - t) ? i : bi, 0));
    const cnt = {}; for (let i = 1; i < di.length; i++) { const n = di[i] - di[i - 1]; cnt[n] = (cnt[n] || 0) + 1; }
    let meter = 4, bc = 0; for (const [n, c] of Object.entries(cnt)) if (c > bc && +n >= 2 && +n <= 7) { bc = c; meter = +n; }
    const phase = di.length ? di[0] % meter : 0;
    for (const gi of W) { const { w, lam, bassW } = GRID[gi];
      const val = p => MODE === 'log' ? Math.log(p + 1e-4) / 9.2 + 1 : p;   // log ramené entre 0 et 1
      const extra = w ? (b, ch) => { const i = VI[ch.r + ':' + ch.q]; return i == null ? 0 : w * val(P[b][i]); } : null;
      const dec = E.decode(feat, beats, { vocab: 'sept', minBeats: 2, inversions: true, lam, bassW, extra, extraNC: w ? b => w * val(P[b][NIDX]) : null });
      const tidy = E.tidyChords(dec.chords, meter, phase, { passing: true });
      const pred = t => { let j = -1; for (let i = 0; i < beats.length; i++) if (beats[i] <= t) j = i; else break; const c = j >= 0 ? tidy[j] : null; return c && c.r >= 0 ? { r: c.r, m: E.MINOR_Q.has(c.q) ? 'min' : 'maj' } : null; };
      res[gi].push({ name, s: score(pred, CT[name]) });
    }
    process.stdout.write('.');
  }
  console.log();
  const lines = []; for (const w of W) { const g = {}; for (const x of res[w]) { const k = x.name.match(/_(BN|Funk|Jazz|Rock|SS)/)[1]; (g[k] = g[k] || []).push(x.s); } lines.push([100 * res[w].reduce((s, x) => s + x.s, 0) / res[w].length, JSON.stringify(GRID[w]) + ' ' + Object.entries(g).map(([k, a]) => k + ' ' + (100 * a.reduce((s, v) => s + v, 0) / a.length).toFixed(1)).join(' | ')]); }
  lines.sort((a, b) => b[0] - a[0]); for (const l of lines.slice(0, 8)) console.log(l[0].toFixed(1), l[1]); console.log('...'); console.log(lines[lines.length - 1][0].toFixed(1), lines[lines.length - 1][1]);
})();
