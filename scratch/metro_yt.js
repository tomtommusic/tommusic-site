const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
const truth = JSON.parse(fs.readFileSync('batterie120.json'));
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const speed of [100, 75]) {
    const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
    await c.route(/youtube\.com\/iframe_api/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync('fake_yt_q.js', 'utf8') }));
    await c.route(/fonts|ytimg/, r => r.abort());
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8765/tonality/?demo');
    await p.fill('#url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); await p.click('.round'); await p.waitForTimeout(1500);
    // sans son transposé, pas de détection : on tape le tempo… ici on injecte les temps détectés à partir du fichier (mode test)
    await p.evaluate(() => { const T = window.__tonality; });
    await p.evaluate(async () => {
      const ab = await (await fetch('/tonality/_test.wav')).arrayBuffer(), oc = new OfflineAudioContext(1, 1, 48000), buf = await oc.decodeAudioData(ab);
      const tt = PR.newTracker(buf.sampleRate), L = buf.getChannelData(0); for (let i = 0; i < L.length; i += 16384) tt.push(L.subarray(i, i + 16384), i / buf.sampleRate, 1);
      PR.setAnalysis(tt.analyze(), buf.duration);
    });
    if (speed !== 100) { await p.fill('#tempo', String(speed)); await p.dispatchEvent('#tempo', 'input'); }
    await p.click('#m-on'); await p.click('#play'); await p.waitForTimeout(2000);
    const log = await p.evaluate(async () => {
      const out = [], orig = TonalityAudio.playClick;
      TonalityAudio.playClick = (cx, when, sound, level, vol) => { const a = window.__fakeAudio; out.push({ heard: a.currentTime + (when - cx.currentTime) * a.playbackRate, level }); };
      await new Promise(r => setTimeout(r, 8000)); TonalityAudio.playClick = orig; return out;
    });
    const errsMs = log.map(x => { let best = 1e9; for (const t of truth) if (Math.abs(x.heard - t) < Math.abs(best)) best = x.heard - t; return best * 1000; });
    const mean = errsMs.reduce((s, x) => s + x, 0) / errsMs.length, sd = Math.sqrt(errsMs.reduce((s, x) => s + (x - mean) ** 2, 0) / errsMs.length);
    console.log(`YouTube simulé, vitesse ${speed} % : ${log.length} clics, écart moyen ${mean.toFixed(1)} ms, dispersion ${sd.toFixed(1)} ms, max ${Math.max(...errsMs.map(Math.abs)).toFixed(1)} ms | BPM affiché ${await p.textContent('#m-bpm')} | ${await p.textContent('#m-bpm-s')}`, errs);
    await c.close();
  }
  await b.close();
})();
