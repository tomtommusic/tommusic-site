const K = require('/home/claude/tommusic-site/tonality/keys.js'), synth = require('./synth');
const N = ['Do','Do#','Ré','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'];
const kn = k => N[k.tonic] + (k.mode === 'maj' ? '' : 'm');
const pop = [[0,'maj'],[4,'maj'],[5,'min'],[3,'maj']], minor = [[0,'min'],[3,'min'],[4,'7'],[0,'min']], ballad = [[0,'maj'],[5,'min'],[1,'min'],[4,'7']], jazz=[[1,'min'],[4,'7'],[0,'maj'],[0,'maj']];
const tests = {
  'Do → Ré (+2)': [[{ tonic: 0, mode: 'maj', prog: pop, bars: 32 }, { tonic: 2, mode: 'maj', prog: pop, bars: 16 }], {}],
  'Lam → Sibm (+1)': [[{ tonic: 9, mode: 'min', prog: minor, bars: 28 }, { tonic: 10, mode: 'min', prog: minor, bars: 16 }], { seed: 3 }],
  'Sol, accordé +30 c, sans modulation': [[{ tonic: 7, mode: 'maj', prog: ballad, bars: 44 }], { tuning: 30, seed: 5 }],
  'Mib → Fa → Sol': [[{ tonic: 3, mode: 'maj', prog: pop, bars: 20 }, { tonic: 5, mode: 'maj', prog: ballad, bars: 16 }, { tonic: 7, mode: 'maj', prog: pop, bars: 12 }], { seed: 7, bpm: 96 }],
  'Mi (ii-V-I), accordé -40 c': [[{ tonic: 4, mode: 'maj', prog: jazz, bars: 40 }], { tuning: -40, seed: 9 }],
  'Rém → Fa (relative)': [[{ tonic: 2, mode: 'min', prog: minor, bars: 24 }, { tonic: 5, mode: 'maj', prog: pop, bars: 24 }], { seed: 11 }],
  'Si → Do (+1, dernier refrain 8 mes.)': [[{ tonic: 11, mode: 'maj', prog: pop, bars: 40 }, { tonic: 0, mode: 'maj', prog: pop, bars: 8 }], { seed: 13, bpm: 120 }],
};
for (const [name, [secs, opt]] of Object.entries(tests)) {
  const s = synth(secs, opt), tr = new K.Tracker(s.sr);
  const t = Date.now();
  for (let i = 0; i < s.x.length; i += 4096) tr.push(s.x.subarray(i, i + 4096), i / s.sr, 1);
  const r = tr.analyze();
  console.log(`\n${name}  (${(Date.now()-t)} ms)\n  vérité : ` + s.truth.map(x => x.t.toFixed(0) + 's ' + kn(x)).join(' | '));
  console.log('  trouvé : ' + r.segments.map(x => x.t0.toFixed(0) + 's ' + kn(x.key) + ` (conf ${x.conf}${x.alt ? ', ou ' + kn(x.alt) : ''})`).join(' | ') + `  accordage ${r.tuning} c`);
}
