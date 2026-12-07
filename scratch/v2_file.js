const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const truth = require('/home/claude/tommusic-site/tonality/_eval/truth_synth.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const name of Object.keys(truth)) {
    const p = await b.newPage({ viewport: { width: 1360, height: 1400 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.route(/fonts|youtube|ytimg/, r => r.abort());
    await p.goto('http://localhost:8765/tonality/?demo');
    await p.setInputFiles('#file', `/home/claude/tommusic-site/tonality/_eval/synth/${name}.wav`);
    await p.waitForTimeout(3000);
    const mid = [await p.textContent('#m-prog-t'), await p.textContent('#m-ana-n')].join(' | ');
    await p.waitForFunction(() => PR._grid() && PR._grid().source === 'lock', null, { timeout: 90000 });
    const r = await p.evaluate(tr => {
      const g = PR._grid(); const downs = g.beats.filter((_, i) => g.pos[i] === 0);
      const hit = (ref, est) => ref.filter(t => est.some(e => Math.abs(e - t) < 0.07)).length / ref.length;
      const last = tr.beats[tr.beats.length - 1];
      return { meter: g.meter, bpm: +(60 / g.period).toFixed(1), beats: hit(tr.beats, g.beats).toFixed(2), downs: hit(tr.downs, downs).toFixed(2), faux: downs.filter(t => t > tr.beats[0] - .1 && t <= last + .1 && !tr.downs.some(e => Math.abs(e - t) < .07)).length, cells: document.querySelectorAll('#bars .bar').length };
    }, truth[name]);
    console.log(name, JSON.stringify(r), '| pendant:', mid, '| après:', await p.textContent('#m-done-t'), errs);
    if (name === 'valse84') {
      await p.click('#play'); await p.click('#m-on'); await p.waitForTimeout(4000);
      // glisser de la mesure 3 à la mesure 6
      const c3 = await p.$('#bars .bar[data-k="2"]'), c6 = await p.$('#bars .bar[data-k="5"]');
      const b3 = await c3.boundingBox(), b6 = await c6.boundingBox();
      await p.mouse.move(b3.x + 10, b3.y + 10); await p.mouse.down(); await p.mouse.move(b6.x + 10, b6.y + 10, { steps: 5 }); await p.mouse.up();
      await p.waitForTimeout(1500);
      console.log('boucle', await p.evaluate(() => [window.__tonality && 0, document.getElementById('loop-info').textContent, document.getElementById('pt-a').textContent, document.getElementById('pt-b').textContent]));
      await p.screenshot({ path: 'v2.png', fullPage: false, clip: { x: 200, y: 330, width: 1160, height: 1070 } });
    }
    await p.close();
  }
  await b.close();
})();
