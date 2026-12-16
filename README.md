# The Gilded Observatory

Entry for [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/thierryzhou973-hue/makefun-gilded-observatory/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/thierryzhou973-hue/makefun-gilded-observatory/reward.svg)

A spot-the-difference game painted entirely in code: two near-identical
pictures side by side, thick red rings on the differences already found,
several still hiding, and one HUD counting **found / left / time / misses**.

Three genuinely different hunts, escalating — 27 differences in all, none
repeated between scenes:

- **Scene 1 · Harbour Dawn** — 7 differences (a shrinking sun, a vanishing
  cloud and buoy, teal lighthouse stripes, a flipping sail, a leaping fish,
  three crates becoming two).
- **Scene 2 · Night Market** — 9 differences (lanterns, a moon-for-star
  sign, a waking cat, spice jars, oranges, a darkening window, flowers in a
  bicycle basket).
- **Scene 3 · Alpine Observatory** — 11 differences (a waxing moon, a comet,
  an opening dome slit, a tilting telescope, a snowman's swapped hat, an
  owl on its branch).

Click a difference in either picture. `H` pulses a hint, `R` restarts the
scene, `N` moves on, `1`–`3` choose a scene. Differences are data
(`game/src/scenes/`), `applyDiffs` in `game/src/diffs.js` is pure, decor is
seeded and deterministic, and `node tools/preflight.mjs` proves the counts,
pairwise IoU = 0, centroid separation and edge margins before submission.

Static offline HTML game, no network requests. Run the entrypoint with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, or simply open
`game/index.html` in a desktop browser and play.
