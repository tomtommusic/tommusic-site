const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/tonality/_eval/eval.html');
  const r = await p.evaluate(async () => {
    const T = await (await fetch('truth_synth.json')).json(), out = [];
    const cl = BeatML.create(); await cl.load();
    for (const [k, tr] of Object.entries(T)) {
      const ab = await (await fetch(tr.wav)).arrayBuffer(), oc = new OfflineAudioContext(1, 1, 48000), buf = await oc.decodeAudioData(ab), x = buf.getChannelData(0);
      const r = await BeatML.analyzeBuffer(cl, x, buf.sampleRate);
      // mesure : nombre médian de temps entre deux premiers temps
      const cnt = []; for (let i = 1; i < r.downs.length; i++) cnt.push(r.beats.filter(t => t >= r.downs[i - 1] - 0.01 && t < r.downs[i] - 0.01).length);
      cnt.sort((a, b) => a - b);
      const d = []; for (let i = 1; i < r.beats.length; i++) d.push(r.beats[i] - r.beats[i - 1]); d.sort((a, b) => a - b);
      out.push({ k, vraiMesure: tr.meter, mesure: cnt[cnt.length >> 1], bpm: Math.round(60 / d[d.length >> 1]), temps: Math.round(100 * fmeasure(r.beats, tr.beats)), premiers: Math.round(100 * fmeasure(r.downs, tr.downs)) });
    }
    return out;
  });
  console.table(r); await b.close();
})();
