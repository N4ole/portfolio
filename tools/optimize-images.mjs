// Convertit en WebP (qualité 82, largeur max 1600 px) les PNG/JPEG de assets/img/
// qui n'ont pas encore leur version .webp. Utilisé par le workflow images.yml.
// Dépendance : sharp (installé uniquement dans la CI : npm i --no-save sharp).
import { readdirSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import sharp from 'sharp';
import { ROOT } from './i18n-lib.mjs';

const IMG = join(ROOT, 'assets/img');
// Images à garder telles quelles (formats exigés par les réseaux sociaux / iOS)
const KEEP = new Set(['og-image.jpg', 'apple-touch-icon.png']);

function* walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

let converted = 0;
for (const file of walk(IMG)) {
  const ext = extname(file).toLowerCase();
  if (!['.png', '.jpg', '.jpeg'].includes(ext) || KEEP.has(file.split('/').pop())) continue;
  const out = file.slice(0, -ext.length) + '.webp';
  if (existsSync(out)) continue;
  await sharp(file).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  const gain = 100 - Math.round((statSync(out).size / statSync(file).size) * 100);
  console.log(`✔ ${file.replace(ROOT, '')} → .webp (${gain} % plus léger)`);
  converted += 1;
}
console.log(`${converted} image(s) convertie(s).`);
