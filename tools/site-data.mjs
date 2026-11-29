// Génère assets/data/site.json : indique quels CV sont présents.
// { "cv": true, "cvEn": false } → le site propose le CV français, même en anglais.
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './i18n-lib.mjs';

const cv = existsSync(join(ROOT, 'assets/cv/cv-eloan-delbroeuve.pdf'));
const cvEn = existsSync(join(ROOT, 'assets/cv/cv-eloan-delbroeuve-en.pdf'));
writeFileSync(join(ROOT, 'assets/data/site.json'), `${JSON.stringify({ cv, cvEn }, null, 2)}\n`);
console.log(`site.json : cv = ${cv}, cvEn = ${cvEn}`);
if (!cv) {
  // Les liens CV sont écrits en dur dans le HTML : sans le PDF, ils seraient cassés.
  console.error('✖ assets/cv/cv-eloan-delbroeuve.pdf est introuvable : les liens « Télécharger mon CV » seraient cassés.');
  process.exit(1);
}
