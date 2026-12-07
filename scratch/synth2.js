// Chansons synthétiques avec temps connus : accords, basse (temps 1 et 3), batterie optionnelle, tempo qui peut fluctuer.
const SR = 48000, MAJ = [0, 2, 4, 5, 7, 9, 11];
function rng(s) { s >>>= 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
module.exports = function (o) {
  o = Object.assign({ bpm: 120, bars: 32, drums: true, drift: 0, seed: 1, tonic: 0, intro: 1.3, meter: 4 }, o);
  const R = rng(o.seed), beats = [];
  let t = o.intro, bpm = o.bpm;
  for (let b = 0; b < o.bars * o.meter; b++) { beats.push(t); const dv = o.drift ? (Math.sin(b / 23) * o.drift + (R() - 0.5) * o.drift * 0.6) : 0; t += 60 / (bpm * (1 + dv)); }
  const total = t + 2, x = new Float32Array(Math.ceil(total * SR));
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const tone = (t0, d, f, a, harm, dec) => { const i0 = Math.floor(t0 * SR), n = Math.floor(d * SR);
    for (let h = 1; h <= harm; h++) { const fh = f * h; if (fh > 9000) break; const ah = a * Math.pow(0.55, h - 1), w = 2 * Math.PI * fh / SR;
      for (let i = 0; i < n && i0 + i < x.length; i++) x[i0 + i] += ah * Math.min(1, i / 200) * Math.exp(-i / SR * dec) * Math.sin(w * i); } };
  const prog = [[0, [0, 4, 7]], [4, [0, 4, 7]], [5, [0, 3, 7]], [3, [0, 4, 7]]];
  for (let b = 0; b < beats.length; b++) {
    const bar = Math.floor(b / o.meter), pos = b % o.meter, [deg, q] = prog[bar % 4], root = (o.tonic + MAJ[deg]) % 12, bt = beats[b], nb = beats[b + 1] || bt + 0.5;
    if (pos === 0) { const len = (beats[b + o.meter] || bt + 2) - bt; for (const iv of q) tone(bt, len, hz(60 + (root + iv) % 12), 0.07, 5, 0.8); }
    if (pos === 0 || (o.meter === 4 && pos === 2)) tone(bt, nb - bt, hz(36 + root), 0.22, 5, 3);
    // mélodie en croches discrètes (attaques douces partout, pas seulement sur les temps)
    if (R() < 0.5) tone(bt, (nb - bt) / 2, hz(72 + (o.tonic + MAJ[Math.floor(R() * 7)]) % 12), 0.05, 3, 4);
    if (R() < 0.5) tone(bt + (nb - bt) / 2, (nb - bt) / 2, hz(72 + (o.tonic + MAJ[Math.floor(R() * 7)]) % 12), 0.05, 3, 4);
    if (o.drums) {
      const hit = (tt, a, dec, lp) => { const i0 = Math.floor(tt * SR); let y = 0; for (let i = 0; i < 4000 && i0 + i < x.length; i++) { const nz = R() * 2 - 1; y = lp ? y + 0.2 * (nz - y) : nz; x[i0 + i] += a * y * Math.exp(-i / dec); } };
      if (pos === 0 || (o.meter === 4 && pos === 2)) { const i0 = Math.floor(bt * SR); for (let i = 0; i < 6000 && i0 + i < x.length; i++) x[i0 + i] += 0.5 * Math.sin(2 * Math.PI * (55 + 80 * Math.exp(-i / 800)) * i / SR) * Math.exp(-i / 2500); }
      if (o.meter === 4 && (pos === 1 || pos === 3)) hit(bt, 0.25, 1500, false);
      hit(bt, 0.06, 300, false); hit(bt + (nb - bt) / 2, 0.05, 300, false);
    }
  }
  for (let i = 0; i < x.length; i++) x[i] += (R() * 2 - 1) * 0.002;
  return { x, sr: SR, beats, total, downIdx: 0 };
};
