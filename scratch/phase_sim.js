const M = 4;
function oldP(res) {
  const vote = rs => { const c = new Array(M).fill(0); rs.forEach(r => c[r]++); let b = 0; for (let r = 1; r < M; r++) if (c[r] > c[b]) b = r; return b; };
  let cur = vote(res.slice(0, 8)); const out = []; let ph = [{ j: 0, r: cur }];
  for (let j = 0; j < res.length;) { if (res[j] === cur) { j++; continue; } let k = j; while (k < res.length && res[k] === res[j]) k++; if (k - j >= 6) { cur = res[j]; ph.push({ j, r: cur }); } j = k; }
  for (let j = 0; j < res.length; j++) { let r = ph[0].r; for (const p of ph) if (p.j <= j) r = p.r; out.push(r); } return out;
}
function vit(res, S = 5) {
  const n = res.length, C = [], B = [];
  let prev = new Array(M).fill(0);
  for (let j = 0; j < n; j++) {
    const cur = [], bk = [];
    let bi = 0; for (let r = 1; r < M; r++) if (prev[r] < prev[bi]) bi = r;
    for (let r = 0; r < M; r++) { const stay = prev[r], sw = prev[bi] + S; const c = stay <= sw ? stay : sw; bk.push(stay <= sw ? r : bi); cur.push(c + (res[j] === r ? 0 : 1)); }
    B.push(bk); prev = cur;
  }
  let r = 0; for (let k = 1; k < M; k++) if (prev[k] < prev[r]) r = k;
  const out = new Array(n); for (let j = n - 1; j >= 0; j--) { out[j] = r; r = B[j][r]; } return out;
}
let rnd = 1; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
for (const scen of ['clean-noise', 'wrong-intro', 'section-shift']) for (const q of [0.1, 0.25, 0.4]) {
  let so = 0, sv = 0, tot = 0;
  for (let t = 0; t < 400; t++) {
    const n = 60 + Math.floor(R() * 40), truth = [], res = [];
    const shiftAt = scen === 'section-shift' ? Math.floor(n / 2) : -1;
    for (let j = 0; j < n; j++) {
      const tr = shiftAt >= 0 && j >= shiftAt ? 2 : 0; truth.push(tr);
      let o = tr;
      if (scen === 'wrong-intro' && j < 10) o = 1;   // le modèle se trompe sur l'intro
      if (R() < q) o = Math.floor(R() * M);
      res.push(o);
    }
    const a = oldP(res), b = vit(res);
    for (let j = 0; j < n; j++) { so += a[j] === truth[j]; sv += b[j] === truth[j]; tot++; }
  }
  console.log(scen.padEnd(14), 'bruit', q, 'ancien', (so / tot * 100).toFixed(1), '% | viterbi', (sv / tot * 100).toFixed(1), '%');
}
