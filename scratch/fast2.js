const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const T = require('/home/claude/tommusic-site/tonality/_eval/truth.json');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/tonality/_eval/fast2.html');
  const names = Object.keys(T).filter((_, i) => i % 5 === 0);
  for (const rate of [+process.argv[2] || 2]) {
    const r = await p.evaluate(([n, r]) => runFast2(n, r), [names, rate]);
    const avg = (f) => (r.reduce((s, x) => s + f(x), 0) / r.length * 100).toFixed(1);
    console.log('vitesse', rate, 'brut temps', avg(x => x.brut.beat), 'brut 1ers', avg(x => x.brut.down), '| octave temps', avg(x => x.octave.beat), 'octave 1ers', avg(x => x.octave.down));
    console.log(r.map(x => x.name + ' ' + x.brut.beat.toFixed(2) + '/' + x.brut.down.toFixed(2) + ' ' + x.octave.beat.toFixed(2) + '/' + x.octave.down.toFixed(2) + ' off' + x.brut.off).join('\n'));
  }
  await b.close();
})();
