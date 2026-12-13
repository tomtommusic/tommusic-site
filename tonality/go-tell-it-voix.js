/* Go Tell It — mélangeur des voix SATB (fichiers choisis par l'utilisateur, gardés dans ce navigateur seulement; rien n'est envoyé au site). */
(function () {
  const $ = id => document.getElementById(id);
  if (!$('gv-pick')) return;
  const PARTS = [['S', 'Soprano', /sopr/i], ['A', 'Alto', /alto/i], ['T', 'Ténor', /t[ée]n/i], ['B', 'Basse', /bas/i]];
  const PIANO = [['P', 'Piano'], ['M', 'Mélodie (piano)']];
  const ALL = PARTS.concat(PIANO);
  // Grille des temps de la piste de Kravchuk (s), mesurée sur le mélange des 4 voix. Indice 12 = 1er temps du refrain.
  const BT = [0.06,0.66,1.26,1.85,2.44,3.06,3.63,4.23,4.84,5.45,6.03,6.65,7.26,7.83,8.40,9.02,9.61,10.21,10.79,11.40,12.03,12.67,13.31,13.87,14.44,15.03,15.64,16.23,16.83,17.40,17.98,18.62,19.23,19.81,20.40,21.05,21.62,22.26,22.87,23.49,24.07,24.67,25.25,25.84,26.44,27.05,27.65,28.27,28.88,29.44,30.06,30.64,31.24,31.87,32.46,33.05,33.65,34.24,34.82,35.40,36.03,36.61,37.19,37.80,38.44,39.10,39.70,40.24,40.83,41.46,42.05,42.64,43.25,43.85,44.43,45.02,45.62,46.24,46.83,47.42,48.02,48.67,49.28,49.86,50.45,51.04,51.65,52.25,52.84,53.44,54.03,54.62,55.23,55.83,56.42,57.00,57.59,58.24,58.85,59.45,60.03,60.67,61.23,61.85,62.45,63.05,63.66];
  // Forme de la piste : refrain, couplet 1 (« light » tenu 6 temps), refrain final. [début partition, fin, début piste, fin piste] en temps.
  const SEG = [[16, 48, 12, 44], [48, 76, 44, 72], [76, 78, 72, 76], [78, 80, 76, 78], [208, 236, 78, 106], [236, 240, 106, 110]];
  const CENTS = 14; // les pistes sont environ 14 cents au-dessus de La 440
  function idxTime(x) { if (x >= BT.length - 1) return BT[BT.length - 1] + (x - (BT.length - 1)) * 0.68; const i = Math.floor(x), f = x - i; return BT[i] + f * (BT[i + 1] - BT[i]); }
  function scoreToTime(b) { for (const [s0, s1, a0, a1] of SEG) if (b >= s0 - 1e-6 && b <= s1 + 1e-6) return idxTime(a0 + (b - s0) * (a1 - a0) / (s1 - s0)); return null; }
  function pianoEvents() {
    const api = window.GT_api; if (!api) return [];
    const out = [];
    for (const e of api.events()) {
      const seg = SEG.find(([s0, s1]) => e[0] >= s0 - 1e-6 && e[0] < s1 - 1e-6); if (!seg) continue;
      const b0 = api.sw(e[0]), b1 = Math.min(api.sw(e[0] + e[1]), seg[1]);
      const t = scoreToTime(b0), t1 = scoreToTime(b1); if (t == null || t1 == null) continue;
      out.push([t, Math.max(0.08, t1 - t), e[2], e[3], e[4]]);
    }
    return out.sort((a, b) => a[0] - b[0]);
  }
  let PEV = [], pIdx = 0, pTimer = 0, live = [];
  const DB = 'gt-voix', ST = 'pistes';
  const st = { S: {}, A: {}, T: {}, B: {}, P: {}, M: { mute: true } };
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
    const anySolo = ALL.some(([p]) => st[p].solo);
    if (st[k].mute || (anySolo && !st[k].solo)) return 0;
    return st[k].vol == null ? 1 : st[k].vol;
  }
  function applyGains() { ALL.forEach(([k]) => { if (st[k].g) st[k].g.gain.setTargetAtTime(gainFor(k), ctx.currentTime, 0.02); }); }

  async function play() {
    audio(); ctx.resume(); if (window.GT_stop) window.GT_stop();
    if (window.GT_api && !window.GT_pianoReady) { $('gv-play').disabled = true; await window.GT_api.loadPiano(); window.GT_pianoReady = true; $('gv-play').disabled = false; }
    if (pos >= dur - 0.05) pos = 0;
    const when = ctx.currentTime + 0.06; srcs = [];
    PARTS.forEach(([k]) => {
      if (!st[k].buf) return;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = st[k].buf;
      g.gain.value = gainFor(k); st[k].g = g; s.connect(g); g.connect(out); s.start(when, pos); srcs.push(s);
    });
    ['P', 'M'].forEach(k => { const g = ctx.createGain(); g.gain.value = gainFor(k); g.connect(out); st[k].g = g; });
    t0 = when - pos; playing = true; $('gv-play').innerHTML = ICS + 'Pause'; loop();
    PEV = pianoEvents(); pIdx = PEV.findIndex(e => e[0] + e[1] > pos); if (pIdx < 0) pIdx = PEV.length;
    clearInterval(pTimer); pTimer = setInterval(schedPiano, 25); schedPiano();
  }
  function schedPiano() {
    const api = window.GT_api; if (!api || !playing) return;
    const ahead = ctx.currentTime + 0.2;
    while (pIdx < PEV.length && t0 + PEV[pIdx][0] < ahead) {
      const [t, d, m, kind, vel] = PEV[pIdx++];
      let at = t0 + t, dd = d; if (at < ctx.currentTime) { dd -= ctx.currentTime - at; at = ctx.currentTime; if (dd < 0.05) continue; }
      const bass = m < 52;
      const src = kind === 1 ? api.pno(at, dd, m, 1.05, 2, st.M.g, CENTS, true) : api.pno(at, dd, m, bass ? 0.9 : 0.6 * vel, bass ? 2 : 1, st.P.g, CENTS, true);
      if (src) live.push(src);
    }
    if (live.length > 200) live = live.slice(-100);
  }
  function stop() {
    if (!playing) return; pos = Math.min(dur, ctx.currentTime - t0); playing = false;
    srcs.forEach(s => { try { s.stop(); } catch (e) {} }); srcs = []; cancelAnimationFrame(raf);
    clearInterval(pTimer); live.forEach(s => { try { s.stop(); } catch (e) {} }); live = [];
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
    ALL.forEach(([k, label]) => {
      const row = document.createElement('div'); row.className = 'gv-row' + (k === 'P' ? ' gv-sep' : '');
      const n = document.createElement('b'); n.textContent = label; row.appendChild(n);
      if (!st[k].buf && !PIANO.some(([p]) => p === k)) { const m = document.createElement('span'); m.className = 'gv-miss'; m.textContent = 'fichier manquant'; row.appendChild(m); rows.appendChild(row); return; }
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
