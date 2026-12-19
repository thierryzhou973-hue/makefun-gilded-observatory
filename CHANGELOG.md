# The Gilded Observatory — changelog

## v3.5 — 2026-12-19

- **Correctif HUD** : les 3 points de progression étaient posés sur la règle dorée
  (y = HUD.height − 2), à moitié cachés. Remplacés par des pastilles numérotées
  `1 · 2 · 3` à côté des compteurs : scène active rouge, résolue turquoise, en attente marine.
- **Messages transitoires** : « Found: … » / « Not there … » / « Hint: … » expirent après
  ~2,6 s et le pied de page revient à l'aide (avant, le dernier message restait bloqué).
- **Minuteur figé** à la complétion d'une scène (`state.doneAt`) ; les clics après complétion
  ne comptent plus de fautes ; `N` boucle de la scène 3 vers la scène 1.
- **Carte de fin** : quand les trois chasses sont résolues, une carte bord d'or résume le run —
  temps total, fautes totales, temps par scène — et `R` relance un run neuf depuis la scène 1.
- **Cadre doré** : filet or (2 px) à l'intérieur du cadre marine des deux panneaux.
- **Anneau d'éclosion** : halo vert en expansion (420 ms) autour de chaque différence trouvée.
- **Version** : `VERSION = '3.5'` dans `config.js`, affichée en pied de page ; titre de page à jour.
- **Accessibilité** : `#status` (aria-live) est maintenant mis à jour à chaque événement.
- **Logique pure** : `game/src/run.js` (`newRun`, `recordScene`, `clearScene`, `allDone`,
  `summarize`), couverte par `tests/run.test.mjs` (6 tests) → 11 tests au total avec `node --test`.
- **Captures** régénérées (HUD, filet doré, pastilles) ; `node main.ts` → dossier 986 456 octets.

## v3 — 2026-12-16

- Trois chasses peintes en code (7 / 9 / 11 = 27 différences), anneaux épais, HUD trouvé / restant /
  temps / fautes, preflight exécutable (comptes, IoU = 0, séparation, marges, déterminisme).
