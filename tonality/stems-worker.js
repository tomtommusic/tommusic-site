/* Tonality — séparation des pistes (voix, batterie, basse, guitare, piano, autres) dans un fil de calcul.
   Modèle : HTDemucs 6 sources (Demucs v4, Meta AI, licence MIT), exporté en ONNX sans sa STFT.
   Ici : STFT, STFT inverse et assemblage des segments, comme demucs.apply (segments de 7,8 s, chevauchement 25 %,
   pondération triangulaire). Calcul sur la carte graphique (WebGPU) si possible, sinon sur le processeur. */
import * as ort from './vendor/ort126/ort.webgpu.min.mjs';

const SR = 44100, NFFT = 4096, HOP = 1024, L = 343980, T = 336, F = 2048, S = 6, PAD = 1536;
const SOURCES = ['drums', 'bass', 'other', 'vocals', 'guitar', 'piano'];
const BASE = new URL('./', import.meta.url).href;
const MODEL = BASE + 'vendor/demucs/htdemucs_6s.onnx.gz?v=1';
let session = null, loadP = null, EP = '';

async function fetchBin(url, onProg, keep) {
  let cache = null, r = null;
  if (keep && self.caches) { try { cache = await caches.open('tonality-models-v1'); r = await cache.match(url); } catch (e) { cache = null; } }
  const cached = !!r;
  if (!r) r = await fetch(url);
  if (!r.ok) throw new Error('fetch ' + url + ' ' + r.status);
  let buf;
  const total = +r.headers.get('content-length') || 0;
  if (onProg && !cached && total && r.body) {
    const rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProg(Math.min(1, got / total)); }
    const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } buf = all.buffer;
  } else buf = await r.arrayBuffer();
  if (cache && !cached) { try { await cache.put(url, new Response(buf.slice(0), { headers: { 'content-type': 'application/octet-stream' } })); } catch (e) { } }
  const b = new Uint8Array(buf);
  if (/\.gz(\?|$)/.test(url) && b[0] === 0x1f && b[1] === 0x8b) return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return buf;
}

function load(onProg, forceCpu) {
  if (loadP) return loadP;
  loadP = (async () => {
    const wasm = await fetchBin(BASE + 'vendor/ort126/ort-wasm-simd-threaded.asyncify.wasm.gz?v=1.26.0', null, true);
    ort.env.wasm.wasmPaths = { mjs: BASE + 'vendor/ort126/ort-wasm-simd-threaded.asyncify.mjs', wasm: URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' })) };
    ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
    ort.env.wasm.proxy = false;
    const model = new Uint8Array(await fetchBin(MODEL, onProg, true));
    const opts = ep => ({ executionProviders: [ep], graphOptimizationLevel: 'all' });
    if (!forceCpu && self.navigator && navigator.gpu) {
      try {
        session = await ort.InferenceSession.create(model, opts('webgpu')); EP = 'webgpu';
        // essai : certaines cartes donnent des NaN; dans ce cas on passe au processeur
        const o = await runSeg(new Float32Array(2 * L).fill(0).map((_, i) => Math.sin(i * 0.05) * 0.3));
        if (!o || !isFinite(o.time[1000]) || !isFinite(o.time[S * 2 * L - 1000])) throw new Error('NaN WebGPU');
      } catch (e) { console.warn('Tonality : WebGPU indisponible pour la séparation, calcul sur le processeur', e); try { session && session.release(); } catch (er) { } session = null; }
    }
    if (!session) { session = await ort.InferenceSession.create(model, opts('wasm')); EP = 'wasm'; }
    return EP;
  })();
  loadP.catch(() => { loadP = null; });
  return loadP;
}

/* ---------- FFT complexe radix 2 (taille 4096) ---------- */
const N = NFFT, LOG = 12, rev = new Uint16Array(N), cosT = new Float64Array(N / 2), sinT = new Float64Array(N / 2), win = new Float64Array(N);
for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < LOG; b++) r |= ((i >> b) & 1) << (LOG - 1 - b); rev[i] = r; win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); }
for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = Math.sin(2 * Math.PI * i / N); }
function fft(re, im, inv) { // en place; inv : signe +, sans division
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  const sg = inv ? 1 : -1;
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1, step = N / size;
    for (let i = 0; i < N; i += size) for (let j = 0, k = 0; j < half; j++, k += step) {
      const wr = cosT[k], wi = sg * sinT[k], a = i + j, b = a + half;
      const tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
    }
  }
}
const fr = new Float64Array(N), fi = new Float64Array(N);

/* ---------- un segment de 7,8 s : x = [gauche (L), droite (L)] normalisé → sorties du modèle ---------- */
async function runSeg(x) {
  // STFT (HTDemucs._spec) : rembourrage réfléchi de 1536 à gauche et 1620 à droite, trames de 4096 au pas de 1024
  const spec = new Float32Array(4 * F * T);
  const at = (c, i) => { // signal rembourré (réflexion sans répéter le bord)
    let j = i - PAD; if (j < 0) j = -j; else if (j >= L) j = 2 * (L - 1) - j;
    return x[c * L + j];
  };
  const sc = 1 / 64;
  for (let t = 0; t < T; t++) {
    const o = t * HOP;
    for (let n = 0; n < N; n++) { const w = win[n] * sc; fr[n] = at(0, o + n) * w; fi[n] = at(1, o + n) * w; }
    fft(fr, fi, false);
    // deux canaux réels dans une seule FFT : G[k] = (Z[k] + conj Z[N-k]) / 2, D[k] = (Z[k] - conj Z[N-k]) / 2i
    for (let k = 0; k < F; k++) {
      const m = (N - k) & (N - 1), zr = fr[k], zi = fi[k], cr = fr[m], ci = -fi[m];
      spec[(0 * F + k) * T + t] = (zr + cr) / 2; spec[(1 * F + k) * T + t] = (zi + ci) / 2;
      spec[(2 * F + k) * T + t] = (zi - ci) / 2; spec[(3 * F + k) * T + t] = -(zr - cr) / 2;
    }
  }
  const out = await session.run({ mix: new ort.Tensor('float32', x, [1, 2, L]), spec: new ort.Tensor('float32', spec, [1, 4, F, T]) });
  const so = out.spec_out.data, to = out.time_out.data;
  // STFT inverse (HTDemucs._ispec) + partie temporelle; enveloppe des fenêtres constante (1,5) sur toute la plage gardée
  const y = new Float32Array(S * 2 * L); y.set(to);
  const g = 64 / N / 1.5;
  for (let s = 0; s < S; s++) {
    const base = s * 4 * F * T;
    for (let t = 0; t < T; t++) {
      // gauche + i·droite : une seule FFT inverse pour les deux canaux
      for (let k = 0; k < F; k++) {
        const lr = so[base + (0 * F + k) * T + t], li = so[base + (1 * F + k) * T + t], rr = so[base + (2 * F + k) * T + t], ri = so[base + (3 * F + k) * T + t];
        fr[k] = lr - ri; fi[k] = li + rr;
        if (k > 0) { const m = N - k; fr[m] = lr + ri; fi[m] = -li + rr; }
      }
      fr[0] = so[base + 0 * F * T + t]; fi[0] = so[base + 2 * F * T + t];   // composante continue : partie imaginaire ignorée
      fr[F] = 0; fi[F] = 0;
      fft(fr, fi, true);
      const o0 = t * HOP - PAD, oL = (s * 2) * L, oR = (s * 2 + 1) * L;
      const n0 = Math.max(0, -o0), n1 = Math.min(N, L - o0);
      for (let n = n0; n < n1; n++) { const w = win[n] * g; y[oL + o0 + n] += fr[n] * w; y[oR + o0 + n] += fi[n] * w; }
    }
  }
  return { time: y };
}

/* ---------- toute la chanson ---------- */
let cancelId = 0;
async function separate(id, left, right, onProg) {
  const n = left.length;
  // normalisation globale (comme demucs.separate)
  let m = 0; for (let i = 0; i < n; i++) m += left[i] + right[i]; m /= 2 * n;
  let v = 0; for (let i = 0; i < n; i++) { const d = (left[i] + right[i]) / 2 - m; v += d * d; }
  const sd = Math.sqrt(v / n) + 1e-8;
  const stride = Math.floor(0.75 * L), wmax = Math.floor(L / 2);
  const wgt = i => (i < L / 2 ? i + 1 : L - i) / wmax;
  // sortie finale en 16 bits entrelacés (moitié moins de mémoire); accumulation en flottant sur une fenêtre glissante
  const outs = []; for (let s = 0; s < S; s++) outs.push(new Int16Array(2 * n));
  const W = L + stride, acc = new Float32Array(S * 2 * W), sw = new Float32Array(W);
  let accStart = 0;
  const flush = upto => { // écrit [accStart, upto) dans la sortie et décale la fenêtre
    const k = upto - accStart; if (k <= 0) return;
    for (let s = 0; s < S; s++) {
      const o = outs[s], aL = acc.subarray((s * 2) * W, (s * 2 + 1) * W), aR = acc.subarray((s * 2 + 1) * W, (s * 2 + 2) * W);
      for (let i = 0; i < k; i++) {
        const w = sw[i] || 1, a = Math.round((aL[i] / w * sd + m) * 32767), b = Math.round((aR[i] / w * sd + m) * 32767);
        o[2 * (accStart + i)] = a > 32767 ? 32767 : a < -32768 ? -32768 : a; o[2 * (accStart + i) + 1] = b > 32767 ? 32767 : b < -32768 ? -32768 : b;
      }
      aL.copyWithin(0, k); aL.fill(0, W - k); aR.copyWithin(0, k); aR.fill(0, W - k);
    }
    sw.copyWithin(0, k); sw.fill(0, W - k); accStart = upto;
  };
  const offs = []; for (let o = 0; o < n; o += stride) offs.push(o);
  const t0 = performance.now();
  for (let si = 0; si < offs.length; si++) {
    if (cancelId !== id) throw new Error('annulé');
    const off = offs[si], len = Math.min(L, n - off), delta = L - len, start = off - (delta >> 1);
    // segment de 7,8 s; le dernier, plus court, est centré (contexte réel avant, zéros après), comme demucs
    const x = new Float32Array(2 * L);
    for (let i = 0; i < L; i++) { const j = start + i; if (j >= 0 && j < n) { x[i] = (left[j] - m) / sd; x[L + i] = (right[j] - m) / sd; } }
    const { time: y } = await runSeg(x);
    flush(off);
    const sh = delta >> 1;
    for (let i = 0; i < len; i++) {
      const w = wgt(i), a = off + i - accStart; sw[a] += w;
      for (let s = 0; s < S; s++) { acc[(s * 2) * W + a] += w * y[(s * 2) * L + sh + i]; acc[(s * 2 + 1) * W + a] += w * y[(s * 2 + 1) * L + sh + i]; }
    }
    const el = (performance.now() - t0) / 1000, done = (si + 1) / offs.length;
    onProg(done, el / done * (1 - done));
  }
  flush(n);
  return outs;
}

self.onmessage = async e => {
  const d = e.data || {};
  if (d.type === 'load') {
    try { const ep = await load(p => self.postMessage({ type: 'dl', p }), d.cpu); self.postMessage({ type: 'ready', ep }); }
    catch (er) { self.postMessage({ type: 'error', msg: String(er && er.message || er) }); }
  } else if (d.type === 'cancel') cancelId++;
  else if (d.type === 'separate') {
    const id = ++cancelId;
    try {
      await load(p => self.postMessage({ type: 'dl', p }), d.cpu);
      self.postMessage({ type: 'ready', ep: EP });
      const outs = await separate(id, d.left, d.right, (p, eta) => self.postMessage({ type: 'prog', p, eta, ep: EP }));
      self.postMessage({ type: 'done', stems: outs, names: SOURCES, ep: EP }, outs.map(o => o.buffer));
    } catch (er) { self.postMessage({ type: 'error', msg: String(er && er.message || er) }); }
  }
};
