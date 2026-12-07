const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const c = await b.newContext({ viewport: { width: 1360, height: 1100 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.setInputFiles('#file', '/home/claude/tommusic-site/tonality/_eval/synth/valse84.wav');
  await p.waitForTimeout(2500); console.log('pendant:', await p.textContent('#m-bpm-s'));
  await p.waitForFunction(() => PR._grid() && PR._grid().source === 'ml', null, { timeout: 60000 });
  console.log('après:', await p.textContent('#m-bpm-s'), '| mesure', await p.inputValue('#m-meter'));
  await p.screenshot({ path: 'ml_tools.png', clip: { x: 0, y: 420, width: 1360, height: 520 } });
  const it = await p.evaluate(() => PR.save()); console.log('sauvegarde ml:', it.ml && it.ml.beats.length, it.ml && it.ml.downs.length);
  await p.evaluate(it => { PR.reset(); PR.load(it); }, it);
  console.log('rechargé:', JSON.stringify((({ source, meter }) => ({ source, meter }))(await p.evaluate(() => { const g = PR._grid(); return { source: g.source, meter: g.meter }; }))), await p.textContent('#m-bpm-s'), errs);
  await b.close();
})();
