// Prépare le HTML servi aux visiteurs, à partir des sources du dépôt :
//  1. insère partials/header.html et partials/footer.html dans chaque page
//     (vraie navigation dans le HTML, même sans JavaScript) et marque le lien actif ;
//  2. avec --csp (déploiement et tests de CI uniquement) : écrit la Content-Security-Policy
//     de chaque page, avec l'empreinte SHA-256 de ses scripts inline. Elle n'est pas
//     commitée : en local, elle bloquerait le rechargement automatique de Live Server.
// Les partials restent la source unique : on les modifie, puis `npm run html:build`.
// En CI : node tools/build-html.mjs --check (échoue si une page n'est pas à jour).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, htmlFiles } from './i18n-lib.mjs';

const check = process.argv.includes('--check');
const withCsp = process.argv.includes('--csp');
const partial = (name) => readFileSync(join(ROOT, 'partials', `${name}.html`), 'utf8').replace(/\r\n/g, '\n').trim();
const HEADER = partial('header');
const FOOTER = partial('footer');

const CSP_BASE = [
  "default-src 'self'",
  "connect-src 'self' https://api.github.com https://formspree.io",
  "img-src 'self' data:",
  "style-src 'self'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://formspree.io",
];

/** Remplace le contenu de <tag id="…" …> … </tag> (première balise fermante qui suit). */
function fill(html, tag, id, content, file) {
  const open = new RegExp(`<${tag} id="${id}"[^>]*>`);
  const m = open.exec(html);
  if (!m) throw new Error(`${file} : <${tag} id="${id}"> introuvable`);
  const start = m.index + m[0].length;
  const end = html.indexOf(`</${tag}>`, start);
  if (end === -1) throw new Error(`${file} : </${tag}> introuvable`);
  return `${html.slice(0, start)}\n${content}\n  ${html.slice(end)}`;
}

function indent(block, spaces) {
  const pad = ' '.repeat(spaces);
  return block.split('\n').map((l) => (l ? pad + l : l)).join('\n');
}

function build(html, file) {
  const root = html.match(/<html[^>]*\sdata-root="([^"]*)"/)?.[1] ?? '';
  const page = html.match(/<html[^>]*\sdata-page="([^"]*)"/)?.[1] ?? '';
  const section = page.startsWith('project-') ? 'projects' : page;

  let header = HEADER.replaceAll('{{root}}', root);
  header = header.replace(`data-nav="${section}" `, `data-nav="${section}" aria-current="page" `);
  const footer = FOOTER.replaceAll('{{root}}', root);
  let out = fill(html, 'header', 'site-header', indent(header, 4), file);
  out = fill(out, 'footer', 'site-footer', indent(footer, 4), file);

  // Les fichiers commités n'ont pas de CSP : --csp l'ajoute dans la copie publiée ou testée.
  if (!withCsp) return out;

  // CSP : empreinte de chaque script inline exécutable (pas le JSON-LD, qui n'est pas exécuté)
  const hashes = [...out.matchAll(/<script(?![^>]*\ssrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`);
  const csp = [...CSP_BASE, `script-src 'self' ${hashes.join(' ')}`.trim()].join('; ');
  const metas = `<meta http-equiv="Content-Security-Policy" content="${csp}">\n  <meta name="referrer" content="strict-origin-when-cross-origin">`;
  out = out.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n  ${metas}`);
  return out;
}

let changed = 0;
for (const file of htmlFiles().filter((f) => !f.startsWith('partials'))) {
  const path = join(ROOT, file);
  const before = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const after = build(before, file);
  if (after !== before) {
    changed += 1;
    if (check) console.error(`✖ ${file} n'est pas à jour (partials)`);
    else writeFileSync(path, after);
  }
}
if (check && changed) {
  console.error('\nLancez `npm run html:build` puis commitez le résultat.');
  process.exit(1);
}
console.log(check ? '✔ Header et footer à jour dans toutes les pages.' : `✔ ${changed} page(s) mise(s) à jour.`);
