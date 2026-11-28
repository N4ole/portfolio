// Génère assets/data/site.json : { "cv": true } si le PDF du CV est présent.
// Le site masque ainsi proprement le bouton tant que le CV n'est pas déposé.
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './i18n-lib.mjs';

const cv = existsSync(join(ROOT, 'assets/cv/cv-eloan-delbroeuve.pdf'));
writeFileSync(join(ROOT, 'assets/data/site.json'), `${JSON.stringify({ cv }, null, 2)}\n`);
console.log(`site.json : cv = ${cv}`);
