const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  const r = await p.evaluate(async () => {
    const ab = await (await fetch('/tonality/_eval/synth/batterie120.wav')).arrayBuffer(), oc = new OfflineAudioContext(1, 1, 48000), buf = await oc.decodeAudioData(ab);
    const L0 = buf.getChannelData(0), sr = buf.sampleRate, out = {};
    for (const secs of [60, 100, 200]) {
      const L = new Float32Array(sr * secs); for (let i = 0; i < L.length; i++) L[i] = L0[i % L0.length];
      for (const [nm, opt] of [['petit', { model: 'vendor/beatthis/beatthis_small0_int8.onnx.gz' }], ['grand', undefined]]) {
        const cl = BeatML.create(opt); await cl.load(); const t = performance.now();
        const res = await BeatML.analyzeBuffer(cl, L, sr); cl.terminate();
        out[nm + secs] = { n: res.beats.length, last: +res.beats[res.beats.length - 1].toFixed(1), ms: Math.round(performance.now() - t) };
      }
    }
    return out;
  });
  console.log(JSON.stringify(r, null, 1)); await b.close();
})();
