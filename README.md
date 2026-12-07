# Outils de test de Tonality (pas publiés sur le site)

Cette branche garde les outils qui ont servi à mesurer et vérifier Tonality. Elle n'est pas servie par GitHub Pages : seul `main` l'est.

- `eval-pages/` : pages de test à mettre dans `tonality/_eval/` (temps, accords, CQT, séparation) et vérités de référence (GuitarSet, chansons de synthèse).
- `scratch/` : scripts Playwright (tests de bout en bout, mise en page, métronome, sync YouTube, accords, pistes) et serveur local `srv.js` (port 8765).
- `cm_eval/` : évaluation des accords en Python/JS (ChordMini + moteur Chart It).
- `separation/ref.py` : implémentation de référence numpy de HTDemucs (STFT, STFT inverse, assemblage), pour valider `stems-worker.js`.

Fichiers lourds non inclus (à retélécharger) :
- audio GuitarSet (`_eval/audio`, CC BY 4.0) ;
- `final0.onnx` (Beat This!, version ReaBeat v2.0.0-model) ;
- `htdemucs_6s.onnx` (GamerNationinc/GgMusicMaker, version models-v1) ;
- WAV de synthèse (régénérés par `scratch/mkwav.js`, `mkdrum.js`, `synth*.js`).
