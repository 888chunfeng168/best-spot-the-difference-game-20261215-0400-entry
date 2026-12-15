// Second Look — The Twinlight Gallery, a spot-the-difference game entry.
// The game itself is the static site under game/ (index.html plus ES modules,
// every picture painted in code, every sound synthesised, zero network use).
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file into /output (MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with the kit's vendored buildDossier, so the
// judge reads the same summary the gate rebuilds byte for byte.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the gate: dossier text budget, at most four screenshots of at
// most 256 KiB, and the game/ tree limits that share the /output budget.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });

const shotsSource = join(repoRoot, 'screenshots');
if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
  throw new Error('game/index.html is missing beside main.ts; nothing to hand in');
}
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(shotsSource)) {
  cpSync(shotsSource, join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
const dossierBytes = Buffer.byteLength(dossier);
console.log(`Second Look handed in: game/, screenshots/ and dossier.json (${dossierBytes} bytes) written to ${outputDir}`);
