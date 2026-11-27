// DealSift hand-in program (Node 22, standard library only).
//
// The site itself is the app/ folder beside this file: plain static files
// (index.html, style.css, data.js, main.js, views.js) that a browser opens
// directly — no build step, and nothing the page loads comes over the network.
// The deals live in app/data.js; each one links out to the store selling it.
//
// This program prepares the entry for the judge:
//   1. it sanity-checks the package (the app folder, its screenshots, and the
//      deal board's size) and refuses to hand in a broken or oversized entry;
//   2. it copies app/ and screenshots/ into the output directory;
//   3. it writes dossier.json there with the vendored make.fun library —
//      vendor/makefun-frontend.ts is left exactly as the kit handed it out,
//      because the scorer requires the dossier to be byte for byte what its
//      own copy of that library writes.
//
// Run it the way the grader does, or locally with an output directory of your
// own:  MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site itself with `node serve.ts` (http://localhost:8080).

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SHOT_LIMIT_BYTES = 262144; // 256 KiB, the scorer's per-screenshot cap

function fail(message) {
  throw new Error(`DealSift hand-in refused: ${message}`);
}

// --- Preflight: the entry must be whole before any of it is copied out. ---

const appDir = join(root, 'app');
if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing');

const dataSource = readFileSync(join(appDir, 'data.js'), 'utf8');
const dealCount = (dataSource.match(/\n\s+id: "/g) || []).length;
if (dealCount < 10) fail(`only ${dealCount} deals found in app/data.js`);

const shotsDir = join(root, 'screenshots');
const shotNames = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort()
  : [];
if (shotNames.length < 3 || shotNames.length > 4) fail(`expected 3 or 4 screenshots, found ${shotNames.length}`);
for (const name of shotNames) {
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes > SHOT_LIMIT_BYTES) fail(`${name} is ${bytes} bytes, over the ${SHOT_LIMIT_BYTES}-byte cap`);
}

// --- Copy the site and its screenshots into the output directory. ---

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

// --- Write the dossier the judge reads. ---
// Only text_max_bytes shapes the bytes the library writes; the remaining
// options restate the scorer's caps so an oversized entry is refused here
// rather than at the site: at most 4 screenshots of 256 KiB each, and an
// app/ of at most 993 files and 16 MiB beside the output's own entry cap.

const dossierText = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossierText);

console.log(`DealSift: ${dealCount} deals, ${shotNames.length} screenshots (${shotNames.join(', ')}), dossier written to ${outputDir}`);
