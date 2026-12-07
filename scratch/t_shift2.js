const { PitchShifter, FFT } = require('/home/claude/tommusic-site/tonality/shifter.js');
const sr = 48000;
function spec(x, off) { const n = 65536, f = new FFT(n), re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = (x[i + off] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
  f.run(re, im, -1); return Array.from({ length: n / 2 }, (_, k) => Math.hypot(re[k], im[k])); }
function run(x, st) { const ps = new PitchShifter(4096, 4); ps.ratio = Math.pow(2, st / 12); const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i += 128) { const o = new Float32Array(128); ps.process(x.subarray(i, i + 128), o); y.set(o, i); } return y; }
const rms = (x, a) => { let s = 0; for (let i = a; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / (x.length - a)); };
// 1) sinus : gain + pureté (énergie hors du pic attendu)
for (const st of [-7, -5, -2, -1, 0, 1, 2, 3, 5, 7]) {
  const N = sr * 2, x = new Float32Array(N); const f0 = 261.63;
  for (let i = 0; i < N; i++) x[i] = 0.4 * Math.sin(2 * Math.PI * f0 * i / sr) + 0.2 * Math.sin(2 * Math.PI * 2 * f0 * i / sr) + 0.15 * Math.sin(2 * Math.PI * 1.5 * f0 * i / sr) + 0.2 * Math.sin(2 * Math.PI * 65.4 * i / sr);
  const y = run(x, st), S = spec(y, 20000), r = Math.pow(2, st / 12);
  let tot = 0, inPk = 0; const tg = [f0, 2 * f0, 1.5 * f0, 65.4].map(f => f * r * 65536 / sr);
  S.forEach((m, k) => { tot += m * m; if (tg.some(t => Math.abs(k - t) < 6)) inPk += m * m; });
  console.log('st', st, 'gain', (rms(y, 20000) / rms(x, 20000)).toFixed(3), 'pureté', (100 * inPk / tot).toFixed(2) + '%');
}
