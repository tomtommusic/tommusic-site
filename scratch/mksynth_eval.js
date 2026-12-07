const synth = require('./synth2'), fs = require('fs');
const cases = { valse84: { bpm: 84, meter: 3, seed: 8, drums: false }, rapide160: { bpm: 160, seed: 5, bars: 40 }, ballade76: { bpm: 76, drums: false, seed: 4 }, batterie120: { bpm: 120, drift: 0.01, seed: 31 }, valse150batt: { bpm: 150, meter: 3, seed: 12 } };
const truth = {};
for (const [k, o] of Object.entries(cases)) {
  const s = synth(o); let mx = 0; for (const v of s.x) mx = Math.max(mx, Math.abs(v));
  const n = s.x.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(s.x[i] / mx * 0.8 * 32767), 44 + i * 2);
  fs.writeFileSync('/home/claude/tommusic-site/tonality/_eval/synth/' + k + '.wav', b);
  const M = o.meter || 4; truth[k] = { beats: s.beats, downs: s.beats.filter((_, i) => i % M === 0), meter: M, wav: 'synth/' + k + '.wav' };
}
fs.writeFileSync('/home/claude/tommusic-site/tonality/_eval/truth_synth.json', JSON.stringify(truth)); console.log(Object.keys(truth));
