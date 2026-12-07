const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); await p.goto('http://localhost:8765/tonality/');
  const r = await p.evaluate(async () => {
    const SR = 48000, oc = new OfflineAudioContext(2, SR * 6, SR);
    const n = await SignalsmithStretch(oc, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' });
    const osc = oc.createOscillator(); osc.frequency.value = 220; osc.connect(n); n.connect(oc.destination); osc.start();
    n.start(); n.schedule({ active: true, semitones: 0 });
    const plan = [[1, 5], [2, -3], [3, 2], [4, -7]];
    for (const [t, st] of plan) oc.suspend(t).then(async () => { await n.schedule({ active: true, semitones: st, formantCompensation: true, formantBaseHz: 0 }); oc.resume(); });
    const buf = await oc.startRendering(), x = buf.getChannelData(0);
    // fréquence par passages à zéro, par tranches de 50 ms
    const out = [];
    for (let s = 0.5; s < 5.9; s += 0.05) { const a = Math.floor(s * SR), e = Math.floor((s + 0.05) * SR); let z = 0; for (let i = a + 1; i < e; i++) if (x[i - 1] < 0 && x[i] >= 0) z++; out.push([+s.toFixed(2), z * 20]); }
    return out;
  });
  // résumer : moment où chaque nouvelle fréquence apparaît
  let prev = null; for (const [t, f] of r) { if (prev === null || Math.abs(f - prev) > 8) console.log('t =', t, 's →', f, 'Hz'); prev = f; }
  await b.close();
})();
