/* Tonality — pistes séparées (voix, guitare, piano, basse, batterie, autres).
   La séparation (HTDemucs, Meta AI, MIT) se fait dans stems-worker.js; la lecture dans stems-player.js, qui suit
   l'horloge du lecteur (le fichier continue de jouer en silence : il reste le maître du temps, de la boucle et de la vitesse).
   Le son des pistes passe ensuite par le même moteur de transposition que l'original. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const ORDER = [3, 4, 5, 1, 0, 2];   // affichage : voix, guitare, piano, basse, batterie, autres (indices du modèle)
  const NAMES = { 0: '🥁 Batterie', 1: '🎻 Basse', 2: '🎶 Autres', 3: '🎤 Voix', 4: '🎸 Guitare', 5: '🎹 Piano' };
  const ST = {
    worker: null, busy: false, ready: false, node: null, on: true, key: null,
    vol: [1, 1, 1, 1, 1, 1], mute: [false, false, false, false, false, false], solo: [false, false, false, false, false, false],
    timer: null, ep: '', t0: 0
  };

  const fmtEta = s => s < 60 ? Math.max(5, Math.round(s / 5) * 5) + ' s' : Math.floor(s / 60) + ' min ' + String(Math.round(s % 60)).padStart(2, '0');
  function prog(p, txt) {
    $('stems-prog').hidden = false; $('stems-go').hidden = true;
    $('stems-prog-i').style.width = Math.round(p * 100) + '%'; $('stems-prog-t').textContent = txt;
  }
  function info(t) { $('stems-info').textContent = t || ''; }
  const fileKey = () => (typeof SRC !== 'undefined' && SRC && SRC.type === 'file') ? 'file:' + SRC.name : null;

  function available() { return !!(!(typeof isMobile !== 'undefined' && isMobile) && typeof SRC !== 'undefined' && SRC && SRC.type === 'file' && window.__lastStereo && window.AudioWorkletNode); }
  function sync() { // montrer la carte quand une chanson (fichier) est prête
    const card = $('stems-card'); if (!card) return;
    const ok = available() || ST.ready;
    card.hidden = !ok;
    if (!ok) return;
    $('stems-mix').hidden = !ST.ready; $('stems-pre').hidden = ST.ready;
    if (!ST.busy && !ST.ready) { $('stems-prog').hidden = true; $('stems-go').hidden = false; }
  }

  function start() {
    if (ST.busy || !available()) return;
    const S = window.__lastStereo, key = fileKey();
    ST.busy = true; ST.key = key; ST.t0 = performance.now();
    prog(0, 'Préparation…'); info('');
    if (!ST.worker) {
      ST.worker = new Worker('stems-worker.js?v=1', { type: 'module' });
      ST.worker.onerror = e => fail('Le calcul n\'a pas pu démarrer dans ce navigateur. Essaie Chrome ou Edge à jour.' + (e && e.message ? ' (' + e.message + ')' : ''));
    }
    ST.worker.onmessage = e => {
      const d = e.data;
      if (fileKey() !== ST.key) return;   // chanson changée entre-temps
      if (d.type === 'dl') prog(d.p * 0.999, 'Téléchargement du modèle… ' + Math.round(d.p * 100) + ' %');
      else if (d.type === 'ready') { ST.ep = d.ep; prog(0, 'Séparation… 0 %'); }
      else if (d.type === 'prog') prog(d.p, 'Séparation… ' + Math.round(d.p * 100) + ' %' + (d.p > 0.02 && d.p < 1 ? ' · encore ' + fmtEta(d.eta) : '') + (d.ep === 'webgpu' ? ' (carte graphique)' : ' (processeur)'));
      else if (d.type === 'error') fail('La séparation n\'a pas fonctionné : ' + d.msg);
      else if (d.type === 'done') done(d.stems);
    };
    // copies : le fichier original reste intact pour l'écoute et l'analyse
    ST.worker.postMessage({ type: 'separate', left: S.L.slice(), right: (S.R || S.L).slice() });
  }
  function fail(msg) {
    ST.busy = false; $('stems-prog').hidden = true; $('stems-go').hidden = false; info('');
    const st = $('stems-intro'); if (st) { st.textContent = msg; st.classList.add('err'); }
  }
  function cancel() {
    if (ST.worker) { ST.worker.terminate(); ST.worker = null; }
    ST.busy = false; sync(); info('');
  }

  async function done(stems) {
    ST.busy = false;
    const secs = Math.round((performance.now() - ST.t0) / 1000);
    try {
      await ensureCtx();
      if (!ctx.__tonalityStems) ctx.__tonalityStems = ctx.audioWorklet.addModule('stems-player.js?v=1');
      await ctx.__tonalityStems;
      if (ST.node) { try { ST.node.disconnect(); } catch (e) { } }
      ST.node = new AudioWorkletNode(ctx, 'tonality-stems', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
      ST.node.port.postMessage({ stems }, stems.map(s => s.buffer));
      ST.ready = true;
      buildRows(); gains();
      await route();
      info('Prêtes en ' + (secs < 90 ? secs + ' s' : Math.round(secs / 60) + ' min') + (ST.ep === 'webgpu' ? ' (carte graphique)' : ' (processeur)'));
      sync();
    } catch (e) { console.error(e); fail('Les pistes n\'ont pas pu être préparées pour l\'écoute.'); }
  }

  /* ---------- branchement : pistes ou original vers le moteur de transposition ---------- */
  function active() { return !!(ST.ready && ST.on && ST.node); }
  async function route() {
    if (typeof media === 'undefined' || !media) return;
    hook();
    await connectMedia();               // crée le moteur et la source du fichier si ce n'est pas déjà fait
    try { mediaSrc.disconnect(); } catch (e) { }
    try { ST.node.disconnect(); } catch (e) { }
    if (active()) eng.plug(ST.node); else eng.plug(mediaSrc);
    if (typeof applyRatio === 'function') applyRatio();
    clock();
    if (ST.timer) clearInterval(ST.timer);
    ST.timer = active() ? setInterval(clock, 50) : null;
  }
  // horloge du lecteur → lecteur des pistes
  function clock() {
    if (!ST.node || typeof media === 'undefined' || !media || !ctx) return;
    ST.node.port.postMessage({ clock: { t: media.currentTime, at: ctx.currentTime, rate: media.playbackRate || 1, playing: !media.paused && !media.seeking } });
  }
  // la vitesse ≠ 100 % est faite par rééchantillonnage : on remet la hauteur en place dans le moteur (demi-tons)
  function rc() { return active() && media ? -12 * Math.log2(media.playbackRate || 1) : 0; }

  /* ---------- mélangeur ---------- */
  function gains() {
    if (!ST.node) return;
    const anySolo = ST.solo.some(Boolean), g = [];
    for (let s = 0; s < 6; s++) g.push(anySolo ? (ST.solo[s] ? ST.vol[s] : 0) : (ST.mute[s] ? 0 : ST.vol[s]));
    ST.node.port.postMessage({ gains: g });
    document.querySelectorAll('.strow').forEach(r => r.classList.toggle('off', g[+r.dataset.s] === 0));
  }
  function buildRows() {
    const box = $('stems-rows'); box.innerHTML = '';
    for (const s of ORDER) {
      const row = document.createElement('div'); row.className = 'strow'; row.dataset.s = s;
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = NAMES[s];
      const solo = document.createElement('button'); solo.type = 'button'; solo.className = 'btn small'; solo.textContent = 'Solo';
      const mute = document.createElement('button'); mute.type = 'button'; mute.className = 'btn small'; mute.textContent = 'Muet';
      const rng = document.createElement('input'); rng.type = 'range'; rng.min = 0; rng.max = 150; rng.step = 1; rng.value = Math.round(ST.vol[s] * 100);
      const v = document.createElement('span'); v.className = 'v';
      const lab = NAMES[s].replace(/^\S+\s/, '');
      solo.setAttribute('aria-label', 'Solo : ' + lab); mute.setAttribute('aria-label', 'Muet : ' + lab); rng.setAttribute('aria-label', 'Volume : ' + lab);
      const paint = () => {
        solo.setAttribute('aria-pressed', ST.solo[s]); mute.setAttribute('aria-pressed', ST.mute[s]);
        solo.textContent = ST.solo[s] ? '✓ Solo' : 'Solo'; mute.textContent = ST.mute[s] ? '✓ Muet' : 'Muet';
        v.textContent = Math.round(ST.vol[s] * 100) + ' %';
      };
      solo.onclick = () => { ST.solo[s] = !ST.solo[s]; paint(); gains(); };
      mute.onclick = () => { ST.mute[s] = !ST.mute[s]; paint(); gains(); };
      rng.oninput = () => { ST.vol[s] = +rng.value / 100; paint(); gains(); };
      paint();
      row.append(nm, solo, mute, rng, v); box.appendChild(row);
    }
  }
  function resetMix() {
    ST.vol.fill(1); ST.mute.fill(false); ST.solo.fill(false);
    buildRows(); gains();
  }

  function reset() { // nouvelle chanson
    if (ST.worker && ST.busy) { ST.worker.terminate(); ST.worker = null; }
    if (ST.node) { try { ST.node.port.postMessage({ drop: true }); ST.node.disconnect(); } catch (e) { } }
    if (ST.timer) clearInterval(ST.timer);
    Object.assign(ST, { busy: false, ready: false, node: null, timer: null, key: null });
    ST.vol.fill(1); ST.mute.fill(false); ST.solo.fill(false);
    const st = $('stems-intro'); if (st) st.classList.remove('err');
    info(''); sync();
  }

  $('stems-go').onclick = start;
  $('stems-cancel').onclick = cancel;
  $('stems-reset').onclick = resetMix;
  $('stems-on').onchange = e => { ST.on = e.target.checked; route(); };
  // événements du lecteur : envoyer l'horloge tout de suite (lecture, pause, saut, vitesse)
  // (l'élément audio n'est pas dans la page : on s'y abonne directement)
  let hooked = null;
  function hook() {
    if (typeof media === 'undefined' || !media || hooked === media) return;
    hooked = media;
    ['play', 'pause', 'seeking', 'seeked', 'ratechange'].forEach(ev => media.addEventListener(ev, () => {
      if (!ST.node) return;
      clock(); if (ev === 'ratechange' && typeof applyRatio === 'function') applyRatio();
    }));
  }
  setInterval(sync, 1000);
  window.STM = { active, rc, reset, sync, start, _st: ST };
})();
