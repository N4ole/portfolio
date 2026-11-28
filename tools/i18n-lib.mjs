// Fonctions partagées par les outils i18n (Node, aucune dépendance).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

export const loadDict = (lang) =>
  JSON.parse(readFileSync(join(ROOT, 'assets/i18n', `${lang}.json`), 'utf8'));

/** { a: { b: "x" } } → { "a.b": "x" } */
export function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

/** Tous les fichiers HTML du site (pages, pages projets, partials). */
export function htmlFiles() {
  const files = [];
  for (const dir of ['', 'projects', 'partials']) {
    for (const f of readdirSync(join(ROOT, dir))) {
      if (f.endsWith('.html')) files.push(join(dir, f));
    }
  }
  return files;
}

/** Clés utilisées dans un fichier HTML. */
export function usedKeys(html) {
  const keys = new Set();
  for (const m of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) keys.add(m[1]);
  for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of m[1].split(';')) {
      const key = pair.split(':')[1];
      if (key) keys.add(key.trim());
    }
  }
  return keys;
}
