const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const truth = require('/home/claude/tommusic-site/tonality/_eval/truth_synth.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const name of ['valse84', 'batterie120']) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route(/fonts|youtube|ytimg/, r => r.abort());
    await p.goto('http://localhost:8765/tonality/?demo');
    const r = await p.evaluate(async ([name, tr]) => {
      const ab = await (await fetch(`/tonality/_eval/synth/${name}.wav`)).arrayBuffer(), oc = new OfflineAudioContext(1, 1, 48000), buf = await oc.decodeAudioData(ab);
      const L = buf.getChannelData(0), sr = buf.sampleRate, N = 4096, log = [];
      // écoute en direct : 0→14 s à vitesse 75 %, saut à 20 s, puis jusqu'à la fin à 100 %
      const feed = async (from, to, rate) => { for (let i = Math.floor(from * sr); i + N < Math.min(L.length, to * sr); i += N) { PR.push(L.slice(i, i + N), i / sr, rate, sr); if ((i / N) % 60 === 0) { PR.live(); await new Promise(r => setTimeout(r, 30)); } } };
      await feed(0, 14, 0.75); await feed(20, 99, 1);
      for (let k = 0; k < 200; k++) { PR.live(); const g = PR._grid(); log.push(g && g.source); if (g && g.source === 'ml' && k > 20) break; await new Promise(r => setTimeout(r, 300)); }
      const g = PR._grid(), downs = []; for (let i = 0; i < g.beats.length; i++) if ((g.pos ? g.pos[i] : ((i - g.down) % g.meter + g.meter) % g.meter) === 0) downs.push(g.beats[i]);
      const last = tr.beats[tr.beats.length - 1];
      const hit = (ref, est) => ref.filter(t => est.some(e => Math.abs(e - t) < 0.07)).length / ref.length;
      return { src: g.source, meter: g.meter, bpm: Math.round(60 / g.period), beats: hit(tr.beats, g.beats).toFixed(2), downs: hit(tr.downs, downs).toFixed(2), faux: downs.filter(t => t <= last + .1 && !tr.downs.some(e => Math.abs(e - t) < .07)).map(t => t.toFixed(2)) };
    }, [name, truth[name]]);
    console.log(name, JSON.stringify(r), await p.textContent('#m-bpm-s'), errs);
    await p.close();
  }
  await b.close();
})();
