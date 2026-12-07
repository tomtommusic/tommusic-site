const K = require('/home/claude/tommusic-site/tonality/keys.js'), synth = require('./synth');
const pop = [[0,'maj'],[4,'maj'],[5,'min'],[3,'maj']], minor = [[0,'min'],[3,'min'],[4,'7'],[0,'min']], ballad = [[0,'maj'],[5,'min'],[1,'min'],[4,'7']], jazz=[[1,'min'],[4,'7'],[0,'maj'],[0,'maj']];
const tests = [
  [[{ tonic: 0, mode: 'maj', prog: pop, bars: 32 }, { tonic: 2, mode: 'maj', prog: pop, bars: 16 }], {}],
  [[{ tonic: 9, mode: 'min', prog: minor, bars: 28 }, { tonic: 10, mode: 'min', prog: minor, bars: 16 }], { seed: 3 }],
  [[{ tonic: 7, mode: 'maj', prog: ballad, bars: 44 }], { tuning: 30, seed: 5 }],
  [[{ tonic: 3, mode: 'maj', prog: pop, bars: 20 }, { tonic: 5, mode: 'maj', prog: ballad, bars: 16 }, { tonic: 7, mode: 'maj', prog: pop, bars: 12 }], { seed: 7, bpm: 96 }],
  [[{ tonic: 4, mode: 'maj', prog: jazz, bars: 40 }], { tuning: -40, seed: 9 }],
  [[{ tonic: 2, mode: 'min', prog: minor, bars: 24 }, { tonic: 5, mode: 'maj', prog: pop, bars: 24 }], { seed: 11 }],
  [[{ tonic: 11, mode: 'maj', prog: pop, bars: 40 }, { tonic: 0, mode: 'maj', prog: pop, bars: 8 }], { seed: 13, bpm: 120 }],
  [[{ tonic: 5, mode: 'maj', prog: [[0,'maj'],[3,'maj'],[0,'maj'],[4,'7']], bars: 40 }], { seed: 17 }],
  [[{ tonic: 6, mode: 'min', prog: [[0,'min'],[5,'maj'],[2,'maj'],[6,'maj']], bars: 40 }], { seed: 19 }],
  [[{ tonic: 8, mode: 'maj', prog: [[0,'maj'],[5,'min'],[3,'maj'],[4,'maj']], bars: 24 }, { tonic: 9, mode: 'maj', prog: [[0,'maj'],[5,'min'],[3,'maj'],[4,'maj']], bars: 12 }], { seed: 23 }],
];
const songs = tests.map(([secs, opt]) => synth(secs, opt));
function evalCfg(cfg, an, verbose) {
  K.Tracker.opts = cfg; let okTime = 0, tot = 0, modsOk = 0, modsTrue = 0, modsFound = 0;
  for (const s of songs) {
    const tr = new K.Tracker(s.sr); for (let i = 0; i < s.x.length; i += 4096) tr.push(s.x.subarray(i, i + 4096), i / s.sr, 1);
    const r = tr.analyze(an);
    for (let t = 2; t < s.total - 3; t += 0.5) {
      const tru = [...s.truth].reverse().find(x => x.t <= t), fd = r.segments.find(x => x.t0 <= t && t <= x.t1) || r.segments[r.segments.length - 1];
      tot++; if (fd && fd.key.tonic === tru.tonic && fd.key.mode === tru.mode) okTime++;
    }
    modsTrue += s.truth.length - 1; modsFound += r.segments.length - 1;
    for (const m of s.truth.slice(1)) if (r.segments.slice(1).some(x => Math.abs(x.t0 - m.t) < 6)) modsOk++;
    if (verbose) console.log('  ', s.truth.map(x => x.t.toFixed(0) + ':' + x.tonic + x.mode[1]).join(' '), '→', r.segments.map(x => x.t0.toFixed(0) + ':' + x.key.tonic + x.key.mode[1]).join(' '), r.tuning);
  }
  return `temps juste ${(100 * okTime / tot).toFixed(1)}%  modulations trouvées ${modsOk}/${modsTrue}, fausses ${modsFound - modsOk}`;
}
const cfgs = JSON.parse(process.argv[2] || '[[{},{}]]');
for (const [c, a] of cfgs) console.log(JSON.stringify(c), JSON.stringify(a), evalCfg(c, a, process.argv[3] === 'v'));
