// Régénère sitemap.xml avec la date de dernière modification (git) de chaque page,
// Pas de hreflang : la version anglaise est la même URL (traduite en JS), elle n'est pas référencée à part. Usage : node tools/sitemap.mjs
import { execFileSync } from 'node:child_process';
import { statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, htmlFiles } from './i18n-lib.mjs';

const BASE = process.env.SITE_URL || 'https://n4ole.github.io/portfolio/';

function lastmod(file) {
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (d) return d.slice(0, 10);
  } catch { /* pas de git */ }
  return statSync(join(ROOT, file)).mtime.toISOString().slice(0, 10);
}

const pages = htmlFiles().filter((f) => !f.startsWith('partials') && f !== '404.html').sort((a, b) => {
  const rank = (f) => (f === 'index.html' ? 0 : f.includes('/') ? 2 : 1);
  return rank(a) - rank(b) || a.localeCompare(b);
});

const urls = pages.map((f) => {
  const loc = BASE + (f === 'index.html' ? '' : f);
  const priority = f === 'index.html' ? '1.0' : f.includes('/') ? '0.7' : '0.8';
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod(f)}</lastmod>
    <priority>${priority}</priority>
  </url>`;
});

writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`);
console.log(`sitemap.xml : ${urls.length} URL.`);
