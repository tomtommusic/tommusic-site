const T = require('/home/claude/tommusic-site/tonality/tempo.js'), synth = require('./synth2');
const cases = [
  ['120 batterie', { bpm: 120 }], ['92 batterie', { bpm: 92, seed: 2 }], ['140 batterie', { bpm: 140, seed: 3 }],
  ['76 ballade sans batterie', { bpm: 76, drums: false, seed: 4 }], ['160 rapide', { bpm: 160, seed: 5, bars: 40 }],
  ['104 tempo humain (±2 %)', { bpm: 104, drift: 0.02, seed: 6 }], ['128 tempo humain sans batterie', { bpm: 128, drift: 0.015, drums: false, seed: 7 }],
  ['84 en 3/4', { bpm: 84, meter: 3, seed: 8, drums: false }], ['70 lent batterie', { bpm: 70, seed: 9, bars: 20 }],
];
for (const [name, o] of cases) {
  const s = synth(o), tr = new T.Tracker(s.sr), t = Date.now();
  for (let i = 0; i < s.x.length; i += 4096) tr.push(s.x.subarray(i, i + 4096), i / s.sr, 1);
  const r = tr.analyze(), ms = Date.now() - t;
  // F-mesure ±70 ms
  let hit = 0; const used = new Set();
  for (const b of s.beats) { const j = r.beats.findIndex((x, k) => !used.has(k) && Math.abs(x - b) < 0.07); if (j >= 0) { used.add(j); hit++; } }
  const P = hit / r.beats.length, Rc = hit / s.beats.length, F = 2 * P * Rc / (P + Rc || 1);
  // premier temps : le temps détecté le plus proche du vrai premier temps de la 3e mesure
  const M = o.meter || 4, ref = s.beats[2 * M], k = r.beats.findIndex(x => Math.abs(x - ref) < 0.07);
  const db = M === 4 ? r.downbeat4 : r.downbeat3, dOk = k >= 0 && (k % M) === db;
  console.log(`${name.padEnd(34)} BPM ${r.bpm.toFixed(1).padStart(6)} (vrai ${o.bpm})  F=${(100 * F).toFixed(0)}%  1er temps ${dOk ? 'OK' : 'non'}  mesure devinée ${r.meterGuess}  conf ${r.conf}  ${ms} ms`);
}
