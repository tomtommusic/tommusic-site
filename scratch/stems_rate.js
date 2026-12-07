const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); let ne = 0; p.on('pageerror', e => { if (ne++ < 1) console.log('ERR', e.stack.slice(0, 700)); });
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.setInputFiles('#file', process.argv[2] || 'la440.wav');
  await p.waitForFunction(() => !document.getElementById('stems-card').hidden, null, { timeout: 30000 });
  await p.click('#stems-go');
  await p.waitForFunction(() => STM._st.ready, null, { timeout: 400000 });
  await p.click('#play'); await p.waitForTimeout(800);
  const meas = async () => p.evaluate(async () => {
    const an = ctx.createAnalyser(); an.fftSize = 32768; eng.node.connect(an);
    await new Promise(r => setTimeout(r, 1200));
    const f = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(f); let bi = 0; for (let i = 1; i < f.length; i++) if (f[i] > f[bi]) bi = i;
    an.disconnect(); return Math.round(bi * ctx.sampleRate / an.fftSize);
  });
  console.log('100 %:', await meas(), 'Hz');
  await p.evaluate(() => { const r = document.getElementById('tempo'); r.value = 75; r.dispatchEvent(new Event('input')); }); await p.waitForTimeout(500);
  console.log('75 %:', await meas(), 'Hz', 'rate', await p.evaluate(() => media.playbackRate), 'rc', await p.evaluate(() => STM.rc().toFixed(2)));
  await p.evaluate(() => { const r = document.getElementById('tempo'); r.value = 125; r.dispatchEvent(new Event('input')); }); await p.waitForTimeout(500);
  console.log('125 %:', await meas(), 'Hz');
  await p.click('#tp-up'); await p.click('#tp-up'); await p.waitForTimeout(500);
  console.log('125 % +2 demi-tons:', await meas(), 'Hz (attendu ≈ 494)');
  await b.close();
})();
