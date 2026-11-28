// Vérifie que fr.json et en.json ont exactement les mêmes clés, qu'aucune valeur
// n'est vide, et que chaque clé utilisée dans le HTML existe.
// Usage : node tools/i18n-check.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadDict, flatten, htmlFiles, usedKeys } from './i18n-lib.mjs';

const fr = flatten(loadDict('fr'));
const en = flatten(loadDict('en'));
const errors = [];

for (const k of Object.keys(fr)) if (!(k in en)) errors.push(`Clé absente de en.json : ${k}`);
for (const k of Object.keys(en)) if (!(k in fr)) errors.push(`Clé absente de fr.json : ${k}`);
for (const [lang, d] of [['fr', fr], ['en', en]]) {
  for (const [k, v] of Object.entries(d)) {
    if (typeof v !== 'string' || !v.trim()) errors.push(`Valeur vide ou invalide dans ${lang}.json : ${k}`);
  }
}
for (const file of htmlFiles()) {
  const html = readFileSync(join(ROOT, file), 'utf8');
  for (const key of usedKeys(html)) {
    if (!(key in fr)) errors.push(`${file} utilise une clé inconnue : ${key}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n✖ ${errors.length} problème(s) i18n.`);
  process.exit(1);
}
console.log(`✔ i18n : ${Object.keys(fr).length} clés, identiques en FR et EN, toutes définies.`);
