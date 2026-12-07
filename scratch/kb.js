const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args:['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { const o = document.createElement.bind(document); document.createElement = (t, ...a) => { const e = o(t, ...a); if (/^(audio|video)$/i.test(t)) window.__m = e; return e; }; });
  await p.route(/fonts|youtube|ytimg/, r => r.abort());
  await p.goto('http://localhost:8765/tonality/?demo');
  await p.setInputFiles('#file', 'batterie_long.wav'); await p.waitForTimeout(1500);
  const st = () => p.evaluate(() => { const m=window.__m; return m ? [m.paused, +m.currentTime.toFixed(1)] : null; });
  await p.waitForTimeout(1500); console.log(await p.evaluate(() => [document.activeElement.tagName, document.getElementById('v-ec').hidden, window.__m && window.__m.readyState])); await p.keyboard.press(' '); await p.waitForTimeout(800); console.log('space', await st());
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200); console.log('→', await st());
  await p.keyboard.press('l'); await p.waitForTimeout(200); console.log('L', await st());
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200); console.log('←', await st());
  await p.click('#back5'); await p.keyboard.press(' '); await p.waitForTimeout(300); console.log('space after button focus', await st());
  await p.check('#m-autosync').catch(()=>{}); await p.focus('#m-autosync').catch(()=>{}); await p.keyboard.press(' '); await p.waitForTimeout(300); console.log('space on checkbox', await st(), await p.isChecked('#m-autosync'));
  await p.focus('#f-title'); await p.keyboard.press(' '); await p.waitForTimeout(300); console.log('space in title', await st());
  console.log(errs); await b.close();
})();
