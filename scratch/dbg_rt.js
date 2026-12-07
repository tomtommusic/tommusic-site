const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.goto('http://localhost:8765/tonality/');
  const r = await p.evaluate(async () => {
    const ctx = new AudioContext(); await ctx.audioWorklet.addModule('shifter.js?rt'); await ctx.resume();
    const osc = ctx.createOscillator(); osc.frequency.value = 440;
    const n = new AudioWorkletNode(ctx, 'tonality-shifter', { outputChannelCount: [2], processorOptions: { ratio: 1 } });
    const an = ctx.createAnalyser(); an.fftSize = 32768;
    osc.connect(n); n.connect(an); an.connect(ctx.destination); osc.start();
    const peak = () => { const d = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(d); let k = 0; for (let i = 1; i < d.length; i++) if (d[i] > d[k]) k = i; return Math.round(k * ctx.sampleRate / an.fftSize); };
    const out = []; await new Promise(r => setTimeout(r, 1500)); out.push(['0', peak()]);
    n.port.postMessage({ ratio: Math.pow(2, 3 / 12) }); await new Promise(r => setTimeout(r, 1500)); out.push(['+3', peak()]);
    n.port.postMessage({ ratio: Math.pow(2, -2 / 12) }); await new Promise(r => setTimeout(r, 1500)); out.push(['-2', peak()]);
    return out;
  });
  console.log(r, 'attendu ~440, ~523, ~392'); await b.close();
})();
