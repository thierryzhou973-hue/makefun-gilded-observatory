// The Gilded Observatory — entrypoint (Node 22, standard library only).
// Three painted spot-the-difference hunts (Harbour Dawn 7, Night Market 9,
// Alpine Observatory 11; 27 differences, none repeated), rendered entirely
// in code on a 1280x720 canvas with a single mid-hunt HUD counting found,
// left, time and misses. This program copies the static game and its
// screenshots to the output directory and writes the judge's dossier with
// the vendored library from the kit, unchanged.
// Run outside the grader with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const title = 'The Gilded Observatory';
const hunts = [
  { scene: 'Harbour Dawn', differences: 7 },
  { scene: 'Night Market', differences: 9 },
  { scene: 'Alpine Observatory', differences: 11 },
];
console.log(title, hunts.map((h) => `${h.scene} (${h.differences})`).join(', '),
  '-', hunts.reduce((n, h) => n + h.differences, 0),
  'differences in all, each geometrically disjoint (preflight: node tools/preflight.mjs)');

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(title, 'dossier written:', dossier.length, 'bytes');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(title, 'dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
