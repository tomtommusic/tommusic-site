const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Source test'] });
  const c = await b.newContext({ viewport: { width: 1360, height: 1000 } });
  const src = await c.newPage(); await src.goto('http://localhost:8765/tonality/_source-test.html');
  const p = await c.newPage(); await p.goto('http://localhost:8765/tonality/?demo');
  const t = o => p.evaluate(async o => { try { const s = await navigator.mediaDevices.getDisplayMedia(o); const n = s.getAudioTracks().length; s.getTracks().forEach(t => t.stop()); return 'ok audio=' + n; } catch (e) { return e.name + ': ' + e.message; } }, o);
  console.log('A', await t({ video: true, audio: true }));
  await src.evaluate(() => document.getElementById('a').play());
  console.log('B after play()', await t({ video: true, audio: true }));
  console.log('C suppress', await t({ video: true, audio: { suppressLocalAudioPlayback: true } }));
  console.log('D suppress again', await t({ video: true, audio: { suppressLocalAudioPlayback: true } }));
  const full = { video: { displaySurface: 'browser', frameRate: 1, width: 320 }, audio: { suppressLocalAudioPlayback: true, echoCancellation: false, noiseSuppression: false, autoGainControl: false }, preferCurrentTab: false, selfBrowserSurface: 'exclude', systemAudio: 'exclude', surfaceSwitching: 'include', monitorTypeSurfaces: 'exclude' };
  console.log('E full', await t(full));
  for (const k of ['echoCancellation','noiseSuppression','autoGainControl']) { const o = JSON.parse(JSON.stringify(full)); delete o.audio[k]; console.log('E -'+k, await t(o)); }
  const o2 = JSON.parse(JSON.stringify(full)); o2.audio = { suppressLocalAudioPlayback: true }; console.log('F simple audio', await t(o2));
  p.on('console', m => console.log('console:', m.text()));
  await p.click('#other-tab'); await p.click('#activate'); await p.waitForTimeout(3000);
  console.log('G click path:', await p.textContent('#src-status'));
  await p.click('#deactivate').catch(()=>{});
  await p.click('#activate'); await p.waitForTimeout(3000);
  console.log('H click again:', await p.textContent('#src-status'));
  await b.close();
})();
