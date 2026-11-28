// Recopie les textes de fr.json dans le HTML (texte de repli sans JavaScript + SEO).
// Après avoir modifié fr.json, lancer : npm run i18n:sync
// En CI : node tools/i18n-sync.mjs --check (échoue si le HTML n'est pas à jour).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadDict, flatten, htmlFiles } from './i18n-lib.mjs';

const fr = flatten(loadDict('fr'));
const check = process.argv.includes('--check');

const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escText(s).replace(/"/g, '&quot;');

/** Position de la balise fermante correspondant à <tag ...> ouverte avant `from`. */
function findClose(html, tag, from) {
  const re = new RegExp(`<(/?)${tag}(?=[\\s>/])[^>]*>`, 'gi');
  re.lastIndex = from;
  let depth = 1;
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) depth -= 1;
    else if (!m[0].endsWith('/>')) depth += 1;
    if (depth === 0) return m.index;
  }
  throw new Error(`balise </${tag}> introuvable`);
}

function sync(html) {
  let out = '';
  let pos = 0;
  const openRe = /<([a-zA-Z][\w-]*)\b([^>]*)>/g;
  let m;
  while ((m = openRe.exec(html))) {
    const [full, tag] = m;
    let attrs = m[2];
    // 1) attributs traduits
    const attrMatch = attrs.match(/data-i18n-attr="([^"]+)"/);
    if (attrMatch) {
      for (const pair of attrMatch[1].split(';')) {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (!(key in fr)) continue;
        const value = escAttr(fr[key]);
        const re = new RegExp(`(\\s${attr}=")[^"]*(")`);
        attrs = re.test(attrs) ? attrs.replace(re, `$1${value}$2`) : ` ${attr}="${value}"${attrs}`;
      }
    }
    const newOpen = `<${tag}${attrs}>`;
    out += html.slice(pos, m.index) + newOpen;
    pos = m.index + full.length;
    // 2) contenu traduit
    const textKey = attrs.match(/\sdata-i18n="([^"]+)"/);
    const htmlKey = attrs.match(/\sdata-i18n-html="([^"]+)"/);
    const key = (textKey || htmlKey)?.[1];
    if (key && key in fr && !full.endsWith('/>')) {
      const close = findClose(html, tag, pos);
      out += textKey ? escText(fr[key]) : fr[key];
      pos = close;
      openRe.lastIndex = close;
    }
  }
  return out + html.slice(pos);
}

let changed = 0;
for (const file of htmlFiles()) {
  const path = join(ROOT, file);
  const before = readFileSync(path, 'utf8');
  const after = sync(before);
  if (after !== before) {
    changed += 1;
    if (check) console.error(`✖ ${file} n'est pas synchronisé avec fr.json`);
    else writeFileSync(path, after);
  }
}
if (check && changed) {
  console.error('\nLancez `npm run i18n:sync` puis commitez le résultat.');
  process.exit(1);
}
console.log(check ? '✔ HTML synchronisé avec fr.json.' : `✔ ${changed} fichier(s) mis à jour.`);
