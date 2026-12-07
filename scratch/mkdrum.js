const synth = require('./synth2'), fs = require('fs');
const s = synth({ bpm: 120, bars: 24, drift: 0.01, seed: 31 });
let mx = 0; for (const v of s.x) mx = Math.max(mx, Math.abs(v));
const n = s.x.length, b = Buffer.alloc(44 + n * 2);
b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(s.x[i] / mx * 0.8 * 32767), 44 + i * 2);
fs.writeFileSync('batterie120.wav', b); fs.writeFileSync('batterie120.json', JSON.stringify(s.beats));
console.log('ok', s.beats.length, 'temps, dernier', s.beats[s.beats.length - 1].toFixed(2));
