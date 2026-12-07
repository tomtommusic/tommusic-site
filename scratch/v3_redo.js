const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const tr = require('/home/claude/tommusic-site/tonality/_eval/truth_synth.json').valse84;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  const r = await p.evaluate(async () => {
    const ab = await (await fetch('/tonality/_eval/synth/valse84.wav')).arrayBuffer(), oc = new OfflineAudioContext(1, 1, 48000), buf = await oc.decodeAudioData(ab);
    const L = buf.getChannelData(0), sr = buf.sampleRate, N = 4096;
    const feed = async (from, to, fresh) => { for (let i = Math.floor(from * sr); i + N < Math.min(L.length, to * sr); i += N) { PR.push(L.slice(i, i + N), i / sr, 1, sr, fresh); if ((i / N) % 100 === 0) { PR.live(); await new Promise(r => setTimeout(r, 400)); } } };
    await feed(0, 99, true);                       // écoute complète d'abord
    for (let k = 0; k < 20; k++) { PR.live(); await new Promise(r => setTimeout(r, 200)); }
    const before = PR._grid() && PR._grid().source;
    await PR._t.fresh(); PR._t.run();             // « Analyser le tempo » : on repart du début
    await feed(0, 99, false);                      // l'app dit maintenant « déjà entendu » pour la tonalité
    await PR._t.finish();
    const g = PR._grid();
    return { before, after: g && g.source, meter: g && g.meter, bpm: g && Math.round(60 / g.period), note: document.getElementById('m-ana-n').textContent };
  });
  console.log(JSON.stringify(r), errs);
  await b.close();
})();
