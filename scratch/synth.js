// Chansons synthétiques avec tonalités connues. Usage : require('./synth')(spec) → {x: Float32Array, sr}
const SR = 48000;
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// sections : [{tonic, mode, prog:[[deg, 'maj'|'min'|'7'|'dim'], ...], bars}]
module.exports = function synth(sections, opt) {
  opt = Object.assign({ bpm: 112, tuning: 0, seed: 1, noise: 0.05, introSilence: 1.5 }, opt || {});
  const R = rng(opt.seed), beat = 60 / opt.bpm, ref = 440 * Math.pow(2, opt.tuning / 1200);
  const hz = m => ref * Math.pow(2, (m - 69) / 12);
  const total = opt.introSilence + sections.reduce((a, s) => a + s.bars * 4 * beat, 0) + 2;
  const x = new Float32Array(Math.ceil(total * SR));
  const tone = (t0, d, f, a, harm) => {
    const i0 = Math.floor(t0 * SR), n = Math.floor(d * SR);
    for (let h = 1; h <= harm; h++) { const fh = f * h; if (fh > 9000) break; const ah = a * Math.pow(0.55, h - 1), w = 2 * Math.PI * fh / SR, ph = R() * 6.28;
      for (let i = 0; i < n && i0 + i < x.length; i++) { const env = Math.min(1, i / 300) * Math.exp(-i / SR * 1.2) * Math.min(1, (n - i) / 400); x[i0 + i] += ah * env * Math.sin(w * i + ph); } }
  };
  const QS = { maj: [0, 4, 7], min: [0, 3, 7], '7': [0, 4, 7, 10], dim: [0, 3, 6] };
  let t = opt.introSilence; const truth = [];
  for (const sec of sections) {
    const sc = sec.mode === 'maj' ? MAJ : MIN;
    truth.push({ t: t, tonic: sec.tonic, mode: sec.mode });
    for (let bar = 0; bar < sec.bars; bar++) {
      const [deg, q] = sec.prog[bar % sec.prog.length];
      const root = (sec.tonic + sc[deg]) % 12;
      // accord (pad) : 4 temps
      for (const iv of QS[q]) tone(t, 4 * beat, hz(60 + ((root + iv) % 12)), 0.09, 6);
      // basse : temps 1 et 3 (fondamentale), temps 3 parfois la quinte
      tone(t, 2 * beat, hz(36 + root), 0.25, 5); tone(t + 2 * beat, 2 * beat, hz(36 + ((root + (R() < 0.3 ? 7 : 0)) % 12)), 0.2, 5);
      // mélodie : croches dans la gamme, souvent des notes de l'accord
      for (let e = 0; e < 8; e++) {
        if (R() < 0.25) continue;
        const useChord = R() < 0.6, iv = useChord ? QS[q][Math.floor(R() * 3)] + root - sec.tonic : sc[Math.floor(R() * 7)];
        tone(t + e * beat / 2, beat / 2, hz(72 + ((sec.tonic + iv) % 12 + 12) % 12), 0.07, 4);
      }
      // batterie : bruit
      for (let b = 0; b < 8; b++) { const i0 = Math.floor((t + b * beat / 2) * SR); for (let i = 0; i < 2500 && i0 + i < x.length; i++) x[i0 + i] += (R() * 2 - 1) * 0.08 * Math.exp(-i / 500) * (b % 4 === 2 ? 2 : 1); }
      t += 4 * beat;
    }
  }
  for (let i = 0; i < x.length; i++) x[i] += (R() * 2 - 1) * opt.noise * 0.1;
  return { x, sr: SR, truth, total };
};
