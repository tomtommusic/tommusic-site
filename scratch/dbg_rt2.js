const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.goto('http://localhost:8765/tonality/');
  const r = await p.evaluate(async () => {
    const ctx = new AudioContext(); await ctx.resume();
    const n = await SignalsmithStretch(ctx, { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' });
    n.start();
    const osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 220;
    const an = ctx.createAnalyser(); an.fftSize = 32768;
    osc.connect(n); n.connect(an); an.connect(ctx.destination); osc.start();
    const peak = () => { const d = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(d); let k = 1; for (let i = 2; i < 400; i++) if (d[i] > d[k]) k = i; return Math.round(k * ctx.sampleRate / an.fftSize); };
    const w = ms => new Promise(r => setTimeout(r, ms)), out = [];
    const set = o => n.schedule(Object.assign({ active: true, formantSemitones: 0, formantBaseHz: 0 }, o));
    set({ semitones: 0 }); await w(1500); out.push(['0', peak()]);
    set({ semitones: 3, formantCompensation: true }); await w(1500); out.push(['+3 voix naturelle', peak()]);
    set({ semitones: 3, formantCompensation: false }); await w(1500); out.push(['+3 sans correction', peak()]);
    set({ semitones: -2, formantCompensation: true }); await w(2000); out.push(['-2', peak()]);
    set({ semitones: -2.2, formantCompensation: true }); await w(2000); out.push(['-2,2', peak()]);
    set({ semitones: 5, formantCompensation: true }); await w(2000); out.push(['+5', peak()]);
    set({ semitones: -7, formantCompensation: false }); await w(2000); out.push(['-7', peak()]);
    out.push(['latence (s)', +(await n.latency()).toFixed(3)]);
    return out;
  });
  console.log(r, '\nattendu : 220, 262, 262, 196, 194, 294, 147'); await b.close();
})();
