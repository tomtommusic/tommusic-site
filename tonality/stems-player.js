/* Tonality — lecteur des pistes séparées (AudioWorklet).
   Mélange les 6 pistes (16 bits entrelacés) selon leurs volumes, en suivant l'horloge du lecteur principal
   (fichier ou vidéo) : position, vitesse, lecture/pause. Petits écarts : rattrapés en douceur; sauts (boucle, clic) : suivis aussitôt.
   La vitesse ≠ 100 % se fait ici par rééchantillonnage; le moteur de transposition remet ensuite la hauteur en place. */
class TonalityStems extends AudioWorkletProcessor {
  constructor() {
    super();
    this.st = null; this.n = 0; this.g = new Float32Array(6); this.cur = new Float32Array(6);
    this.clk = { t: 0, at: 0, rate: 1, playing: false }; this.pos = 0; this.amp = 0;
    this.port.onmessage = e => {
      const d = e.data;
      if (d.stems) { this.st = d.stems; this.n = d.stems[0].length / 2; }
      if (d.gains) this.g.set(d.gains);
      if (d.clock) {
        const c = d.clock, was = this.clk.playing;
        this.clk = c;
        if (!was && c.playing) { this.pos = this.expected() * sampleRate; this.amp = 0; }
      }
      if (d.drop) { this.st = null; this.n = 0; }
    };
  }
  expected() { const c = this.clk; return c.playing ? c.t + (currentTime - c.at) * c.rate : c.t; }
  process(_in, outs) {
    const out = outs[0], L = out[0], R = out[1] || out[0], B = L.length;
    if (!this.st) { L.fill(0); if (R !== L) R.fill(0); return true; }
    const c = this.clk, exp = this.expected() * sampleRate;
    let step = c.rate;
    if (c.playing) {
      const err = exp - this.pos;
      if (Math.abs(err) > 0.06 * sampleRate) { this.pos = exp; this.amp = 0; }   // saut : on suit aussitôt
      else step = c.rate * (1 + Math.max(-0.02, Math.min(0.02, err / sampleRate * 0.8)));  // petit écart : rattrapage doux
    }
    const target = c.playing ? 1 : 0, st = this.st, n = this.n, g = this.cur, k = 1 / 32768;
    for (let s = 0; s < 6; s++) g[s] += (this.g[s] - g[s]) * 0.08;   // volumes lissés (pas de clic)
    for (let i = 0; i < B; i++) {
      this.amp += (target - this.amp) * (target ? 0.004 : 0.02);
      const p = this.pos, i0 = Math.floor(p), fr = p - i0;
      let l = 0, r = 0;
      if (i0 >= 0 && i0 + 1 < n && this.amp > 1e-4) {
        const a = 2 * i0, b = a + 2;
        for (let s = 0; s < 6; s++) {
          const gs = g[s]; if (gs < 1e-4) continue;
          const x = st[s];
          l += gs * (x[a] + (x[b] - x[a]) * fr); r += gs * (x[a + 1] + (x[b + 1] - x[a + 1]) * fr);
        }
      }
      L[i] = l * k * this.amp; R[i] = r * k * this.amp;
      if (c.playing) this.pos += step;
    }
    return true;
  }
}
registerProcessor('tonality-stems', TonalityStems);
