const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); await p.goto('http://localhost:8765/tonality/');
  const r = await p.evaluate(async () => {
    const out = [];
    for (const st of [0, 2, -3, 5]) {
      const sr = 48000, oc = new OfflineAudioContext(2, sr * 2, sr);
      await oc.audioWorklet.addModule('shifter.js?x=' + st);
      const osc = oc.createOscillator(); osc.frequency.value = 440;
      const n = new AudioWorkletNode(oc, 'tonality-shifter', { outputChannelCount: [2], processorOptions: { ratio: Math.pow(2, st / 12) } });
      
      osc.connect(n); n.connect(oc.destination); osc.start();
      const buf = await oc.startRendering(), x = buf.getChannelData(0);
      // fréquence par passages à zéro sur la 2e seconde
      let z = 0; for (let i = sr + 1; i < 2 * sr; i++) if (x[i - 1] < 0 && x[i] >= 0) z++;
      let e = 0; for (let i = sr; i < 2 * sr; i++) e += x[i] * x[i];
      out.push({ st, hz: z, attendu: +(440 * Math.pow(2, st / 12)).toFixed(1), rms: +Math.sqrt(e / sr).toFixed(3) });
    }
    return out;
  });
  console.log(r); await b.close();
})();
