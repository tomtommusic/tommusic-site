const K = require('/home/claude/tommusic-site/tonality/keys.js'), synth = require('./synth');
K.Tracker.opts = { hsup: 0 };
const ballad = [[0,'maj'],[5,'min'],[1,'min'],[4,'7']];
const s = synth([{ tonic: 5, mode: 'maj', prog: ballad, bars: 30 }], { seed: 7 });
const tr = new K.Tracker(s.sr); for (let i = 0; i < s.x.length; i += 4096) tr.push(s.x.subarray(i, i + 4096), i / s.sr, 1);
const c = new Float64Array(12), b = new Float64Array(12);
for (const f of tr.frames) for (let j = 0; j < 36; j++) { c[Math.round(j / 3) % 12] += f.c[j]; b[Math.round(j / 3) % 12] += f.b[j]; }
const N = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
console.log('treble', N.map((n, i) => n + ':' + (c[i] / Math.max(...c)).toFixed(2)).join(' '));
console.log('bass  ', N.map((n, i) => n + ':' + (b[i] / Math.max(...b)).toFixed(2)).join(' '));
console.log(JSON.stringify(tr.analyze({ bassW: 3 }).segments));
