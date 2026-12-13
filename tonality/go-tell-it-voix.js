/* Go Tell It — mélangeur des voix SATB (fichiers choisis par l'utilisateur, gardés dans ce navigateur seulement; rien n'est envoyé au site). */
(function () {
  const $ = id => document.getElementById(id);
  if (!$('gv-pick')) return;
  const PARTS = [['S', 'Soprano', /sopr/i], ['A', 'Alto', /alto/i], ['T', 'Ténor', /t[ée]n/i], ['B', 'Basse', /bas/i]];
  const DB = 'gt-voix', ST = 'pistes';
  const st = { S: {}, A: {}, T: {}, B: {} };
  let ctx, out, playing = false, pos = 0, t0 = 0, dur = 0, raf = 0, srcs = [];

  function db() {
    return new Promise((ok, ko) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(ST);
      r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
    });
  }
  async function dbPut(k, v) { const d = await db(); return new Promise((ok, ko) => { const tx = d.transaction(ST, 'readwrite'); tx.objectStore(ST).put(v, k); tx.oncomplete = ok; tx.onerror = () => ko(tx.error); }); }
  async function dbGet(k) { const d = await db(); return new Promise((ok, ko) => { const r = d.transaction(ST).objectStore(ST).get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); }
  async function dbClear() { const d = await db(); return new Promise(ok => { const tx = d.transaction(ST, 'readwrite'); tx.objectStore(ST).clear(); tx.oncomplete = ok; }); }

  function audio() {
    if (window.GT_ctx) { ctx = window.GT_ctx(); out = window.GT_master(); return; }
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); out = out || ctx.destination;
  }
  const status = (t, ok) => { const s = $('gv-status'); s.textContent = t; s.className = 'status' + (ok ? ' ok' : ''); };
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  async function decode(blob) { const ab = await blob.arrayBuffer(); return new Promise((ok, ko) => ctx.decodeAudioData(ab, ok, ko)); }

  async function load(files, save) {
    audio();
    const left = [...files], got = {};
    for (const [k, , re] of PARTS) { const i = left.findIndex(f => re.test(f.name || '')); if (i >= 0) got[k] = left.splice(i, 1)[0]; }
    for (const [k] of PARTS) if (!got[k] && left.length) got[k] = left.shift();
    const keys = Object.keys(got);
    if (!keys.length) { status('Aucun fichier audio reconnu.'); return; }
    status('Préparation des voix…');
    try {
      for (const k of keys) {
        st[k].buf = await decode(got[k]); st[k].name = got[k].name || k;
        if (save) await dbPut(k, { blob: got[k], name: st[k].name }).catch(() => {});
      }
    } catch (e) { status('Un des fichiers n\'a pas pu être lu. Choisis des fichiers MP3.'); return; }
    dur = Math.max(...PARTS.map(([k]) => st[k].buf ? st[k].buf.duration : 0));
    render(); status(keys.length + ' voix prêtes' + (save ? ', gardées dans ce navigateur.' : '.'), true);
  }

  function gainFor(k) {
    const anySolo = PARTS.some(([p]) => st[p].solo);
    if (st[k].mute || (anySolo && !st[k].solo)) return 0;
    return st[k].vol == null ? 1 : st[k].vol;
  }
  function applyGains() { PARTS.forEach(([k]) => { if (st[k].g) st[k].g.gain.setTargetAtTime(gainFor(k), ctx.currentTime, 0.02); }); }

  function play() {
    audio(); ctx.resume(); if (window.GT_stop) window.GT_stop();
    if (pos >= dur - 0.05) pos = 0;
    const when = ctx.currentTime + 0.06; srcs = [];
    PARTS.forEach(([k]) => {
      if (!st[k].buf) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = st[k].buf;
      g.gain.value = gainFor(k); st[k].g = g; s.connect(g); g.connect(out); s.start(when, pos); srcs.push(s);
    });
    t0 = when - pos; playing = true; $('gv-play').innerHTML = ICS + 'Pause'; loop();
  }
  function stop() {
    if (!playing) return; pos = Math.min(dur, ctx.currentTime - t0); playing = false;
    srcs.forEach(s => { try { s.stop(); } catch (e) {} }); srcs = []; cancelAnimationFrame(raf);
    $('gv-play').innerHTML = ICP + 'Jouer les voix'; ui();
  }
  window.GV_stop = stop;
  function seek(p) { const was = playing; if (was) stop(); pos = Math.max(0, Math.min(dur, p)); ui(); if (was) play(); }
  function loop() { const p = ctx.currentTime - t0; if (p >= dur) { stop(); pos = 0; ui(); return; } pos = p; ui(); raf = requestAnimationFrame(loop); }
  function ui() { if (!dur) return; $('gv-pf').style.width = (pos / dur * 100).toFixed(1) + '%'; $('gv-t').textContent = fmt(pos) + ' / ' + fmt(dur); }

  const ICP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
  const ICS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';

  function render() {
    const has = PARTS.some(([k]) => st[k].buf);
    $('gv-mix').hidden = !has; $('gv-empty').hidden = has;
    const rows = $('gv-rows'); rows.textContent = '';
    PARTS.forEach(([k, label]) => {
      const row = document.createElement('div'); row.className = 'gv-row';
      const n = document.createElement('b'); n.textContent = label; row.appendChild(n);
      if (!st[k].buf) { const m = document.createElement('span'); m.className = 'gv-miss'; m.textContent = 'fichier manquant'; row.appendChild(m); rows.appendChild(row); return; }
      const mk = (txt, key, aria) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = txt; b.setAttribute('aria-label', aria + ' ' + label); b.setAttribute('aria-pressed', st[k][key] ? 'true' : 'false');
        b.onclick = () => { st[k][key] = !st[k][key]; b.setAttribute('aria-pressed', st[k][key] ? 'true' : 'false'); applyGains(); }; return b; };
      row.appendChild(mk('Solo', 'solo', 'Solo')); row.appendChild(mk('Muet', 'mute', 'Couper'));
      const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 150; r.step = 5; r.value = Math.round((st[k].vol == null ? 1 : st[k].vol) * 100); r.setAttribute('aria-label', 'Volume ' + label);
      r.oninput = () => { st[k].vol = r.value / 100; applyGains(); }; row.appendChild(r);
      rows.appendChild(row);
    });
    ui();
  }

  $('gv-pick').onclick = () => $('gv-file').click();
  $('gv-file').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) { stop(); load(f, true); } };
  $('gv-play').onclick = () => playing ? stop() : play();
  $('gv-prog').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * dur); };
  $('gv-back').onclick = () => seek(pos - 5);
  $('gv-forget').onclick = async () => { stop(); await dbClear().catch(() => {}); PARTS.forEach(([k]) => { st[k] = {}; }); dur = 0; pos = 0; render(); status('Fichiers retirés de ce navigateur.', true); };

  // Restaurer les fichiers déjà choisis (au premier geste, pour que l'audio puisse démarrer sur iPhone)
  (async () => {
    try {
      const saved = []; for (const [k] of PARTS) { const v = await dbGet(k); if (v && v.blob) saved.push(new File([v.blob], v.name || k)); }
      if (!saved.length) return render();
      status(saved.length + ' voix gardées dans ce navigateur. Touche « Jouer les voix ».');
      const go = () => load(saved, false);
      if (location.hash === '#go-tell-it') go(); else $('t-gt').addEventListener('click', go, { once: true });
    } catch (e) { render(); }
  })();
})();
