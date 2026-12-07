const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1360, height: 1200 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 200)); });
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo' + (process.argv[2] === 'en' ? '&lang=en' : ''));
  await p.setInputFiles('#file', 'mix_gd.wav');
  await p.waitForFunction(() => !document.getElementById('stems-card').hidden, null, { timeout: 30000 });
  console.log('carte visible');
  await p.click('#stems-go');
  let last = '';
  for (let i = 0; i < 200; i++) { await p.waitForTimeout(3000); const t = await p.textContent('#stems-prog-t'); if (t !== last) { console.log(t); last = t; } if (await p.evaluate(() => STM._st.ready)) break; }
  console.log('info:', await p.textContent('#stems-info'));
  await p.click('#play'); await p.waitForTimeout(1500);
  // mesure du décalage pistes ↔ original
  const lag = await p.evaluate(async () => {
    const S = STM._st, sp = ctx.createScriptProcessor(4096, 2, 2), m = ctx.createChannelMerger(2), a = [], c = [];
    const g0 = ctx.createGain(); mediaSrc.connect(g0); g0.connect(m, 0, 0); S.node.connect(m, 0, 1); m.connect(sp); const z = ctx.createGain(); z.gain.value = 0; sp.connect(z); z.connect(ctx.destination);
    sp.onaudioprocess = e => { a.push(e.inputBuffer.getChannelData(0).slice()); c.push(e.inputBuffer.getChannelData(1).slice()); };
    await new Promise(r => setTimeout(r, 4000)); sp.disconnect();
    const cat = x => { const n = x.reduce((s, y) => s + y.length, 0), o = new Float32Array(n); let k = 0; for (const y of x) { o.set(y, k); k += y.length; } return o; };
    const A = cat(a), C = cat(c); let best = 0, bl = 0;
    for (let l = -4000; l <= 4000; l += 1) { let s = 0; for (let i = 8000; i < A.length - 8000; i += 4) s += A[i] * C[i + l]; if (s > best) { best = s; bl = l; } }
    return { lag: bl, ms: (bl / ctx.sampleRate * 1000).toFixed(1), n: A.length };
  });
  console.log('décalage pistes vs original (échantillons > 0 = pistes en retard):', JSON.stringify(lag));
  // solo guitare : énergie
  await p.screenshot({ path: 'stems.png', clip: { x: 0, y: 0, width: 1360, height: 1200 }, fullPage: true });
  const el = await p.$('#stems-card'); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: 'stems_card.png' });
  console.log(errs.filter(e => !/ERR_FAILED|Failed to load|favicon|No available adapters/.test(e)));
  await b.close();
})();
