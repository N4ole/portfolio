/**
 * github.js : données « GitHub en direct ».
 *
 * 1. Lit assets/data/github.json, généré chaque jour par la GitHub Action
 *    github-data.yml (aucune limite d'API côté visiteur).
 * 2. Repli : si le fichier est absent ou vide, appel direct à l'API publique,
 *    mis en cache dans sessionStorage pendant 1 h.
 */
import { CONFIG, ROOT } from './config.js';
import { t, getLang, onLangChange, relativeTime, formatDate } from './i18n.js';
import { observeCounter } from './animations.js';

const CACHE_KEY = 'gh-cache-v1';
const TTL = 60 * 60 * 1000;
let dataPromise;

async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub API ${res.status} sur ${path}`);
  return res.json();
}

/** Même format que celui produit par tools/github-data.mjs. */
async function fromApi() {
  const u = CONFIG.githubUser;
  const [user, repos] = await Promise.all([api(`/users/${u}`), api(`/users/${u}/repos?per_page=100&sort=pushed`)]);
  const own = repos.filter((r) => !r.fork);
  const counts = {};
  own.forEach((r) => { if (r.language) counts[r.language] = (counts[r.language] || 0) + 1; });
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const featured = await Promise.all(CONFIG.featuredRepos.map(async (name) => {
    const repo = own.find((r) => r.name.toLowerCase() === name.toLowerCase());
    if (!repo) return null;
    let release = null;
    try {
      // /releases (et non /releases/latest) : renvoie [] au lieu d'une 404 s'il n'y en a pas.
      const [rel] = (await api(`/repos/${u}/${repo.name}/releases?per_page=5`)).filter((r) => !r.draft && !r.prerelease);
      if (rel) release = { tag: rel.tag_name, name: rel.name, published_at: rel.published_at, url: rel.html_url };
    } catch { /* pas de release */ }
    return { name: repo.name, url: repo.html_url, description: repo.description, stars: repo.stargazers_count, release };
  }));
  return {
    generated_at: new Date().toISOString(),
    source: 'api',
    user: { login: user.login, public_repos: user.public_repos, html_url: user.html_url },
    totals: { repos: own.length, stars: own.reduce((s, r) => s + r.stargazers_count, 0) },
    languages_basis: 'repos',
    languages: Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([name, n]) => ({ name, share: n / total })),
    recent: own.slice(0, 6).map((r) => ({
      name: r.name, url: r.html_url, description: r.description, language: r.language,
      stars: r.stargazers_count, pushed_at: r.pushed_at,
    })),
    featured: featured.filter(Boolean),
  };
}

async function load() {
  try {
    const res = await fetch(`${ROOT}assets/data/github.json`, { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.generated_at && data.user) return data;
    }
  } catch { /* fichier absent : on passe au repli */ }
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.t < TTL) return cached.data;
  } catch { /* cache illisible */ }
  const data = await fromApi();
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data })); } catch { /* ignoré */ }
  return data;
}

export const getGithubData = () => (dataPromise ??= load());

// ---------------------------------------------------------------- rendu
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

const STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';

/** Chiffres (dépôts, étoiles) : compteur animé une seule fois. */
export function renderStats(data) {
  document.querySelectorAll('[data-gh-stat]').forEach((node) => {
    const value = node.dataset.ghStat === 'stars' ? data.totals.stars : data.user.public_repos;
    // Un « 0 » n'apporte rien : on masque le chiffre plutôt que de l'afficher.
    const box = node.closest('.indicator, .gh-card') || node;
    box.hidden = !value;
    if (!value) return;
    if (node.dataset.count === String(value)) return;
    node.dataset.count = String(value);
    node.textContent = '0';
    observeCounter(node);
  });
}

/** Ligne « ★ 3 · Dernière release : v6.1.0, 19 novembre 2026 » sous une carte projet. */
export function renderRepoLines(data) {
  document.querySelectorAll('[data-gh-repo]').forEach((node) => {
    const repo = data.featured.find((r) => r.name.toLowerCase() === node.dataset.ghRepo.toLowerCase());
    if (!repo) return;
    const parts = [];
    if (repo.stars) parts.push(`★ ${repo.stars}`);
    if (repo.release) parts.push(t('gh.release', { tag: repo.release.tag, date: formatDate(repo.release.published_at) }));
    node.textContent = parts.join(' · ');
    node.hidden = !parts.length;
  });
}

function repoItem(repo, withRelease) {
  const li = el('li', 'gh-item');
  const a = el('a', '', repo.name);
  a.href = repo.url;
  a.rel = 'noopener';
  a.target = '_blank';
  li.append(a);
  const meta = el('span', 'gh-item__meta');
  if (repo.language) meta.append(el('span', '', repo.language));
  if (repo.stars) {
    const stars = el('span');
    stars.innerHTML = STAR;
    stars.append(String(repo.stars));
    stars.setAttribute('aria-label', t('gh.stars', { n: repo.stars }));
    meta.append(stars);
  }
  if (withRelease) {
    if (repo.release) meta.append(el('span', '', t('gh.release', { tag: repo.release.tag, date: formatDate(repo.release.published_at) })));
  } else if (repo.pushed_at) {
    meta.append(el('span', '', t('gh.updatedAgo', { ago: relativeTime(repo.pushed_at) })));
  }
  li.append(meta);
  li.append(el('p', 'gh-item__desc', repo.description || t('gh.noDesc')));
  return li;
}

/** Bloc complet de la page Projets. */
export function renderLive(data) {
  const root = document.querySelector('[data-gh-live]');
  if (!root) return;
  const langs = root.querySelector('[data-gh-langs]');
  const pct = new Intl.NumberFormat(getLang(), { style: 'percent', maximumFractionDigits: 0 });
  langs.replaceChildren(...data.languages.slice(0, 5).map((l) => {
    const bar = el('div', 'lang-bar');
    const row = el('div', 'lang-bar__row');
    row.append(el('span', '', l.name), el('span', '', pct.format(l.share)));
    const track = el('div', 'lang-bar__track');
    const fill = el('span', 'lang-bar__fill');
    fill.style.width = `${Math.max(2, l.share * 100)}%`;
    track.append(fill);
    bar.append(row, track);
    return bar;
  }), el('p', 'gh-note', t(data.languages_basis === 'bytes' ? 'gh.langNote' : 'gh.langNoteRepos')));

  root.querySelector('[data-gh-featured]').replaceChildren(...data.featured.map((r) => repoItem(r, true)));
  root.querySelector('[data-gh-recent]').replaceChildren(...data.recent.slice(0, 6).map((r) => repoItem(r, false)));
  root.setAttribute('aria-busy', 'false');

  const meta = document.querySelector('[data-gh-meta]');
  if (meta) {
    meta.textContent = data.source === 'api'
      ? t('gh.live')
      : t('gh.updated', { date: relativeTime(data.generated_at) });
  }
}

export function showGithubError(err) {
  console.warn(err);
  document.querySelectorAll('[data-gh-stat]').forEach((n) => { n.textContent = '—'; });
  const live = document.querySelector('[data-gh-live]');
  if (live) live.hidden = true;
  const error = document.querySelector('[data-gh-error]');
  if (error) error.hidden = false;
}

/** Charge les données puis affiche tout ce qui est présent sur la page. */
export async function initGithub({ live = false } = {}) {
  try {
    const data = await getGithubData();
    renderStats(data);
    renderRepoLines(data);
    if (live) renderLive(data);
    onLangChange(() => {
      renderRepoLines(data);
      if (live) renderLive(data);
    });
  } catch (err) {
    showGithubError(err);
  }
}
