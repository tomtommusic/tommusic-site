const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--autoplay-policy=no-user-gesture-required', '--auto-select-tab-capture-source-by-title=Source test'] });
  const c = await b.newContext();
  const src = await c.newPage(); await src.goto('http://localhost:8765/tonality/_source-test.html');
  const p = await c.newPage(); await p.goto('http://localhost:8765/tonality/');
  for (const o of [
    { video: true, audio: true },
    { video: { displaySurface: 'browser' }, audio: { suppressLocalAudioPlayback: true }, selfBrowserSurface: 'exclude' },
    { video: { displaySurface: 'browser', frameRate: 1, width: 320 }, audio: { suppressLocalAudioPlayback: true, echoCancellation: false }, preferCurrentTab: false, selfBrowserSurface: 'exclude', systemAudio: 'exclude', surfaceSwitching: 'include', monitorTypeSurfaces: 'exclude', controller: 'CC' },
  ]) {
    const r = await p.evaluate(async o => { try { if (o.controller) o.controller = new CaptureController(); const s = await navigator.mediaDevices.getDisplayMedia(o); const n = s.getAudioTracks().length; s.getTracks().forEach(t => t.stop()); return 'ok audio=' + n; } catch (e) { return e.name + ': ' + e.message; } }, o);
    console.log(JSON.stringify(o).slice(0, 80), '→', r);
  }
  await b.close();
})();
