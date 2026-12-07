// plafond du test : les vrais accords, mais seulement au début de chaque temps (comme notre grille)
const fs = require('fs');
const T = JSON.parse(fs.readFileSync('/home/claude/bt/truth.json')), CT = JSON.parse(fs.readFileSync('/home/claude/tommusic-site/tonality/_eval/chords_truth.json')), BM = JSON.parse(fs.readFileSync('beats_ml.json'));
let tot = 0, n = 0;
for (const name of Object.keys(T)) {
  const beats = BM[name].beats, tr = CT[name];
  const at = t => { const c = tr.find(x => t >= x[0] && t < x[1]); return c ? c[2] : null; };
  const bc = beats.map((b, i) => at((b + (beats[i + 1] || b + 0.5)) / 2));   // accord au milieu du temps
  let ok = 0, all = 0;
  for (const [a, b, c] of tr) { if (!c) continue; for (let t = a + 0.025; t < b; t += 0.05) { all++; let j = -1; for (let i = 0; i < beats.length; i++) if (beats[i] <= t) j = i; else break; const p = j >= 0 ? bc[j] : null; if (p && p[0] === c[0] && p[1] === c[1]) ok++; } }
  tot += ok / all; n++;
}
console.log('plafond (accords vrais posés sur notre grille de temps) :', (100 * tot / n).toFixed(1), '%');
