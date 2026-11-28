// Génère assets/data/github.json depuis l'API GitHub (utilisé par la GitHub Action
// github-data.yml et par le déploiement). Node 20+, aucune dépendance.
// Usage : GITHUB_TOKEN=xxx node tools/github-data.mjs
// Le fichier n'est réécrit que si les données ont changé (hors date de génération).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './i18n-lib.mjs';

const USER = process.env.GH_DATA_USER || 'N4ole';
const FEATURED = ['LMU-dash', 'anonymat'];
const OUT = join(ROOT, 'assets/data/github.json');
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-github-data' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} sur ${path}`);
  return res.json();
}

const user = await api(`/users/${USER}`);
const repos = (await api(`/users/${USER}/repos?per_page=100&sort=pushed`)).filter((r) => !r.fork);

// Langages : volume de code (octets) cumulé sur tous les dépôts publics non forkés
const bytes = {};
for (const repo of repos) {
  const langs = await api(`/repos/${USER}/${repo.name}/languages`);
  for (const [lang, n] of Object.entries(langs)) bytes[lang] = (bytes[lang] || 0) + n;
}
const totalBytes = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;

const featured = [];
for (const name of FEATURED) {
  const repo = repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
  if (!repo) continue;
  const releases = (await api(`/repos/${USER}/${repo.name}/releases?per_page=10`))
    .filter((r) => !r.draft && !r.prerelease);
  const rel = releases[0];
  featured.push({
    name: repo.name,
    url: repo.html_url,
    description: repo.description,
    stars: repo.stargazers_count,
    release: rel ? { tag: rel.tag_name, name: rel.name, published_at: rel.published_at, url: rel.html_url } : null,
  });
}

const data = {
  generated_at: new Date().toISOString(),
  source: 'action',
  user: { login: user.login, public_repos: user.public_repos, html_url: user.html_url },
  totals: { repos: repos.length, stars: repos.reduce((s, r) => s + r.stargazers_count, 0) },
  languages_basis: 'bytes',
  languages: Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([name, n]) => ({ name, share: Math.round((n / totalBytes) * 1000) / 1000 })),
  recent: repos.slice(0, 6).map((r) => ({
    name: r.name, url: r.html_url, description: r.description, language: r.language,
    stars: r.stargazers_count, pushed_at: r.pushed_at,
  })),
  featured,
};

const strip = (d) => JSON.stringify({ ...d, generated_at: null });
let previous = null;
try { previous = JSON.parse(readFileSync(OUT, 'utf8')); } catch { /* premier passage */ }
if (previous && previous.generated_at && strip(previous) === strip(data)) {
  console.log('github.json : aucune donnée modifiée.');
} else {
  writeFileSync(OUT, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`github.json mis à jour : ${data.user.public_repos} dépôts, ${data.totals.stars} étoiles.`);
}
