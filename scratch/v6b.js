const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Tonality'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt_q.js', 'utf8') }));
  await c.route(/fonts|ytimg/, r => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.fill('#url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); await p.click('.round'); await p.waitForTimeout(1500);
  const popP = c.waitForEvent('page'); await p.click('#activate'); const pop = await popP; await pop.waitForLoadState();
  pop.on('pageerror', e => errs.push('moteur: ' + e.message));
  // enregistrer la musique sortie du moteur (sans les clics) et l'heure des clics
  await pop.evaluate(() => {
    window.__on = []; window.__clk = [];
    const ob = TonalityAudio.build;
    TonalityAudio.build = async (ctx, opts) => {
      const g = ctx.createGain(); g.connect(ctx.destination);
      const sp = ctx.createScriptProcessor(1024, 1, 1), z = ctx.createGain(); z.gain.value = 0; g.connect(sp); sp.connect(z); z.connect(ctx.destination);
      let prevE = 0, lastOn = -1;
      sp.onaudioprocess = e => { const x = e.inputBuffer.getChannelData(0); for (let i = 0; i < x.length; i += 128) { let en = 0; for (let j = 0; j < 128; j++) en += x[i + j] * x[i + j]; const t = e.playbackTime + i / ctx.sampleRate; if (en > 4 * prevE + 0.02 && t - lastOn > 0.2) { __on.push(t); lastOn = t; } prevE = 0.7 * prevE + 0.3 * en; } };
      return ob(ctx, Object.assign({}, opts, { destination: g }));
    };
    const oc = ENG.click; ENG.click = (w, ...a) => { __clk.push(w); return oc(w, ...a); };
  });
  await pop.click('#go'); await pop.waitForTimeout(1500); await p.bringToFront();
  await p.click('#m-analyze');
  await p.waitForFunction(() => PR._grid() && PR._grid().source === 'lock', null, { timeout: 180000 });
  await p.click('#m-on');
  const measure = async label => {
    await pop.evaluate(() => { __on.length = 0; __clk.length = 0; });
    await p.waitForTimeout(7000);
    const r = await pop.evaluate(() => { const d = []; for (const w of __clk) { let best = null; for (const t of __on) if (best == null || Math.abs(t - w) < Math.abs(best - w)) best = t; if (best != null && Math.abs(best - w) < 0.25) d.push(best - w); } d.sort((a, b) => a - b); return { n: d.length, med: Math.round(d[d.length >> 1] * 1000) }; });
    console.log(label, 'musique − clic (ms) :', r.med, '(', r.n, 'clics )');
  };
  console.log('écart de base L0 :', await p.evaluate(() => PR._sy.L0));
  await p.evaluate(() => { const yp = ytp(); const o = yp.getCurrentTime.bind(yp); window.__bias = 0; yp.getCurrentTime = () => o() + window.__bias; });
  await p.evaluate(() => { P.seek(3); P.play(); }); await p.waitForTimeout(1500);
  await measure('avant pause                 ');
  console.log('estimations en direct (e − L0, ms) :', await p.evaluate(() => PR._sy.hist.map(x => Math.round(x * 1000))), 'L0', await p.evaluate(() => Math.round(PR._sy.L0 * 1000)));
  await p.evaluate(() => P.pause()); await p.waitForTimeout(3000);
  await p.evaluate(() => { window.__bias = 0.12; P.play(); });   // horloge YouTube décalée de 120 ms après la reprise
  await p.waitForTimeout(500);
  await measure('reprise, 0-7 s               ');
  await measure('reprise, 7-14 s              ');
  console.log('correction :', await p.evaluate(() => Math.round(PR._sy.corr * 1000)), 'ms');
  await p.evaluate(() => P.pause()); await p.waitForTimeout(3000);
  await p.evaluate(() => { window.__bias = -0.08; P.seek(4); P.play(); });
  await p.waitForTimeout(500);
  await measure('2e reprise (−80 ms), 0-7 s   ');
  await measure('2e reprise, 7-14 s           ');
  console.log('correction :', await p.evaluate(() => Math.round(PR._sy.corr * 1000)), 'ms');
  console.log(errs);
  await b.close();
})();
