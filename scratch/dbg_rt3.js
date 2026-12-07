const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.goto('http://localhost:8765/tonality/');
  const r = await p.evaluate(async () => {
    const ctx = new AudioContext(); await ctx.resume();
    const n = await SignalsmithStretch(ctx, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' });
    n.start();
    const osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 220;
    const an = ctx.createAnalyser(); an.fftSize = 8192;
    osc.connect(n); n.connect(an); an.connect(ctx.destination); osc.start();
    const peak = () => { const d = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(d); let k = 10; for (let i = 11; i < 100; i++) if (d[i] > d[k]) k = i; return Math.round(k * ctx.sampleRate / an.fftSize); };
    const w = ms => new Promise(r => setTimeout(r, ms)), out = [];
    await w(800);
    for (const [label, o] of [['A +5 (sans active)', { semitones: 5 }], ['B -3 avec active', { active: true, semitones: -3 }], ['C +2 outputTime', { active: true, semitones: 2, outputTime: ctx.currentTime }]]) {
      const res = await n.schedule(o); const seq = [];
      for (const t of [200, 600, 1500, 3000]) { await w(t - (seq.length ? [200, 600, 1500, 3000][seq.length - 1] : 0)); seq.push(peak()); }
      out.push([label, JSON.stringify(res), seq.join(' → ')]);
    }
    return out;
  });
  console.log(r); await b.close();
})();
