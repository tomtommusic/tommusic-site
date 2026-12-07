const { PitchShifter, FFT } = require('/home/claude/tommusic-site/tonality/shifter.js');
const sr = 48000;
function peak(x, sr) { const n = 65536, f = new FFT(n), re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = (x[i + 20000] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
  f.run(re, im, -1); let b = 1, bv = 0; const m = k => Math.hypot(re[k], im[k]);
  for (let k = 1; k < n / 2; k++) if (m(k) > bv) { bv = m(k); b = k; }
  const a = m(b - 1), c = m(b + 1), d = 0.5 * (a - c) / (a - 2 * bv + c); return (b + d) * sr / n; }
for (const st of [-5, -2, 0.5, 1, 2, 7]) for (const f0 of [110, 440]) {
  const ps = new PitchShifter(4096, 4); ps.ratio = Math.pow(2, st / 12);
  const N = sr * 2, x = new Float32Array(N), y = new Float32Array(N);
  for (let i = 0; i < N; i++) x[i] = 0.5 * Math.sin(2 * Math.PI * f0 * i / sr);
  for (let i = 0; i < N; i += 128) { const o = new Float32Array(128); ps.process(x.subarray(i, i + 128), o); y.set(o, i); }
  let rmsx = 0, rmsy = 0; for (let i = 20000; i < N; i++) { rmsx += x[i] ** 2; rmsy += y[i] ** 2; }
  console.log(st, f0, 'out', peak(y, sr).toFixed(2), 'expected', (f0 * Math.pow(2, st / 12)).toFixed(2), 'gain', Math.sqrt(rmsy / rmsx).toFixed(3));
}
// timing : ~ échantillons/s
const ps = new PitchShifter(4096, 4); ps.ratio = 1.12; const b = new Float32Array(128), o = new Float32Array(128);
let t = Date.now(); for (let i = 0; i < sr * 10 / 128; i++) ps.process(b, o); console.log('10 s audio mono in', Date.now() - t, 'ms');
