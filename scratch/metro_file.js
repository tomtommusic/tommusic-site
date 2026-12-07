const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const RECORD = `
window.__rec = async (secs) => {
  const T = window.__tonality, c = T.ctx, bus = c.createChannelMerger(2), sp = c.createScriptProcessor(4096, 2, 2), m = [], k = [];
  bus.connect(sp); const z = c.createGain(); z.gain.value = 0; sp.connect(z); z.connect(c.destination);
  T.eng.node.connect(bus, 0, 0);
  const orig = TonalityAudio.playClick;
  TonalityAudio.playClick = (cx, when, sound, level, vol) => {
    const d = TonalityAudio.clickSamples(cx.sampleRate, sound, level), b = cx.createBuffer(1, d.length, cx.sampleRate); b.copyToChannel(d, 0);
    const s = cx.createBufferSource(); s.buffer = b; s.connect(bus, 0, 1); s.start(when);
  };
  sp.onaudioprocess = e => { m.push(new Float32Array(e.inputBuffer.getChannelData(0))); k.push(new Float32Array(e.inputBuffer.getChannelData(1))); };
  await new Promise(r => setTimeout(r, secs * 1000));
  sp.onaudioprocess = null; TonalityAudio.playClick = orig;
  const cat = a => { const n = a.reduce((s, x) => s + x.length, 0), o = new Float32Array(n); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
  const M = cat(m), K = cat(k), sr = c.sampleRate;
  // clics : début de chaque clic
  const clicks = []; let quiet = 1e9;
  for (let i = 0; i < K.length; i++) { if (Math.abs(K[i]) > 0.02) { if (quiet > sr * 0.05) clicks.push(i / sr); quiet = 0; } else quiet++; }
  // musique : enveloppe et attaque la plus nette autour de chaque clic
  const env = new Float32Array(M.length); let a = 0; for (let i = 0; i < M.length; i++) { a = Math.max(Math.abs(M[i]), a * 0.995); env[i] = a; }
  const offs = [];
  for (const t of clicks) {
    const i0 = Math.max(1, Math.floor((t - 0.08) * sr)), i1 = Math.min(M.length - 1, Math.floor((t + 0.08) * sr));
    let best = -1, bi = -1; const w = Math.round(sr * 0.003);
    for (let i = i0 + w; i < i1; i++) { const d = env[i] - env[i - w]; if (d > best) { best = d; bi = i; } }
    if (bi > 0) offs.push((t - bi / sr) * 1000);
  }
  const mean = offs.reduce((s, x) => s + x, 0) / offs.length, sd = Math.sqrt(offs.reduce((s, x) => s + (x - mean) ** 2, 0) / offs.length);
  return { clics: clicks.length, ecart_moyen_ms: +mean.toFixed(1), dispersion_ms: +sd.toFixed(1), max_ms: +Math.max(...offs.map(Math.abs)).toFixed(1) };
};`;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const speed of [50, 75, 90, 100]) {
    const p = await b.newPage({ viewport: { width: 1360, height: 1000 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route(/fonts|youtube|ytimg/, r => r.abort());
    await p.goto('http://localhost:8765/tonality/?demo');
    await p.setInputFiles('#file', '/home/claude/tommusic-site/tonality/_test.wav');
    await p.waitForFunction(() => window.__tonality.ANA, null, { timeout: 30000 }); await p.waitForTimeout(500);
    console.log(`--- vitesse ${speed} % | BPM affiché`, await p.textContent('#m-bpm'), '|', await p.textContent('#m-bpm-s'));
    if (speed !== 100) { await p.fill('#tempo', String(speed)); await p.dispatchEvent('#tempo', 'input'); }
    await p.click('#m-on'); await p.click('#play'); await p.waitForTimeout(3000);
    await p.addScriptTag({ content: RECORD });
    console.log(JSON.stringify(await p.evaluate(() => window.__rec(10))), 'erreurs', errs);
    await p.close();
  }
  await b.close();
})();
