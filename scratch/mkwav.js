const synth = require('./synth'), fs = require('fs');
const pop = [[0,'maj'],[4,'maj'],[5,'min'],[3,'maj']];
const s = synth([{ tonic: 0, mode: 'maj', prog: pop, bars: 24 }, { tonic: 2, mode: 'maj', prog: pop, bars: 12 }], { seed: 4, bpm: 120, tuning: 20 });
let mx = 0; for (const v of s.x) mx = Math.max(mx, Math.abs(v));
const n = s.x.length, buf = Buffer.alloc(44 + n * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(s.sr, 24); buf.writeUInt32LE(s.sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(s.x[i] / mx * 0.8 * 32767), 44 + i * 2);
fs.writeFileSync('Ma chanson test.wav', buf); console.log('ok', s.truth, s.total.toFixed(1));
