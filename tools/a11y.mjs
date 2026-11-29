/* global document, window */
// Test d'accessibilité automatisé : axe-core (WCAG 2.0/2.1 A et AA) sur chaque page,
// dans les deux thèmes et les deux langues. Échoue uniquement sur les violations
// avérées (les résultats « à vérifier manuellement » sont affichés sans bloquer).
// Prérequis : le site servi sur http://localhost:8080 (npm run serve).
import puppeteer from 'puppeteer';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.env.A11Y_BASE || 'http://localhost:8080/';
const PAGES = [
  'index.html', 'about.html', 'skills.html', 'projects.html', 'contact.html', '404.html',
  'projects/homelab.html', 'projects/vault-web.html', 'projects/pasta-scaduta.html',
  'projects/minecraft-server.html', 'projects/outils-maison.html', 'projects/lmu-dash.html',
  'projects/anonymiseur.html',
];

const browser = await puppeteer.launch({
  args: ['--no-sandbox'],
  executablePath: process.env.CHROME_PATH || undefined,
});
let violations = 0;
let incomplete = 0;

for (const theme of ['light', 'dark']) {
  for (const lang of ['fr', 'en']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    // Le site est sombre par défaut : on force le thème comme le ferait le bouton.
    await page.evaluateOnNewDocument((value) => window.localStorage.setItem('theme', value), theme);
    for (const path of PAGES) {
      await page.goto(`${BASE}${path}?lang=${lang}`, { waitUntil: 'networkidle0' });
      // Attend l'insertion du header et des traductions, puis rend visibles les blocs animés.
      await page.waitForSelector('html:not(.i18n-wait) .brand', { timeout: 10000 });
      await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible')));
      await new Promise((r) => setTimeout(r, 1000));
      const active = await page.evaluate(() => document.documentElement.dataset.theme);
      if (active !== theme) throw new Error(`${path} : thème ${active} au lieu de ${theme}`);
      await page.evaluate(axeSource);
      const res = await page.evaluate(() => window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      }));
      incomplete += res.incomplete.length;
      for (const v of res.violations) {
        violations += v.nodes.length;
        console.error(`✖ [${theme}/${lang}] ${path} : ${v.id} (${v.impact}) – ${v.help}`);
        v.nodes.slice(0, 5).forEach((n) => console.error(`    ${n.target.join(' ')}\n      ${n.failureSummary.replace(/\n/g, ' ')}`));
      }
    }
    await page.close();
  }
}
await browser.close();

console.log(`\n${PAGES.length} pages × 2 thèmes × 2 langues testées. ${incomplete} point(s) à vérifier manuellement (non bloquants).`);
if (violations) {
  console.error(`✖ ${violations} violation(s) d'accessibilité.`);
  process.exit(1);
}
console.log('✔ Aucune violation d\'accessibilité.');
