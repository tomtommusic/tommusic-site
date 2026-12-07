const { chromium, devices } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [name, opt, useBar] of [['iPhone barre', devices['iPhone 13'], true], ['ordi carte', { viewport: { width: 1360, height: 900 } }, false]]) {
    const c = await b.newContext(opt); await c.route(/fonts|youtube|ytimg/, r => r.abort());
    const p = await c.newPage();
    await p.goto('http://localhost:8765/tonality/?demo'); await p.setInputFiles('#file', 'la440.wav');
    await p.waitForTimeout(1500);
    await p.evaluate(() => document.getElementById('player-box').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    const tap = async sel => useBar ? p.tap(sel) : p.click(sel);
    await tap(useBar ? '#q-play' : '#play'); await p.waitForTimeout(1200);
    // analyseur branché sur la sortie du moteur
    await p.evaluate(() => { const T = window.__tonality; const an = T.ctx.createAnalyser(); an.fftSize = 32768; T.eng.node.connect(an); window.__an = an; });
    const peak = () => p.evaluate(() => { const an = window.__an, d = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(d); let k = 1; for (let i = 2; i < 2000; i++) if (d[i] > d[k]) k = i; return Math.round(k * window.__tonality.ctx.sampleRate / an.fftSize); });
    const res = [['0', await peak()]];
    for (let i = 0; i < 3; i++) await tap(useBar ? '#q-up' : '#tp-up');
    await p.waitForTimeout(1500); res.push(['+3', await peak()]);
    await tap(useBar ? '#q-zero' : '#tp-zero'); await p.waitForTimeout(1500); res.push(['0', await peak()]);
    console.log(name, JSON.stringify(res), '(attendu 440 → 523 → 440)', 'moteur', await p.evaluate(() => window.__tonality.ENGINE));
  }
  await b.close();
})();
