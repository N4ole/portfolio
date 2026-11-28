/**
 * i18n.js : bilinguisme FR / EN.
 *
 * Les textes vivent dans assets/i18n/fr.json et en.json (mêmes clés).
 * Dans le HTML :
 *   data-i18n="cle.sous_cle"          → remplace le texte de l'élément
 *   data-i18n-html="cle"              → remplace le contenu HTML (balises <strong>, <a>, <code>…)
 *   data-i18n-attr="alt:cle;title:cle2" → remplace des attributs
 * Le français est aussi écrit dans le HTML (repli sans JS + SEO), synchronisé par
 * `npm run i18n:sync`.
 */
import { ROOT } from './config.js';

export const LANGS = ['fr', 'en'];
const html = document.documentElement;
const cache = new Map();
const listeners = new Set();

let lang = html.lang === 'en' ? 'en' : 'fr';
let dict = {};

export const getLang = () => lang;
export const onLangChange = (cb) => listeners.add(cb);

async function loadDict(l) {
  if (cache.has(l)) return cache.get(l);
  let data;
  // Le script inline du <head> a peut-être déjà lancé le téléchargement.
  if (window.__i18n && window.__i18n.lang === l) {
    try { data = await window.__i18n.promise; } catch { data = null; }
  }
  if (!data) {
    const res = await fetch(`${ROOT}assets/i18n/${l}.json`);
    if (!res.ok) throw new Error(`i18n: ${l}.json introuvable`);
    data = await res.json();
  }
  cache.set(l, data);
  return data;
}

/** Traduit une clé ; `vars` remplace les {jetons}. Renvoie la clé si elle manque. */
export function t(key, vars) {
  const value = key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
  if (typeof value !== 'string') return key;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

const has = (key) => typeof key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict) === 'string';

/** Applique les traductions à un sous-arbre du document. */
export function apply(scope = document) {
  scope.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (has(key)) el.textContent = t(key);
  });
  scope.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (has(key)) el.innerHTML = t(key); // contenu de confiance : nos propres dictionnaires
  });
  scope.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key && has(key)) el.setAttribute(attr, t(key));
    });
  });
}

export async function setLang(next) {
  if (!LANGS.includes(next)) return;
  try {
    dict = await loadDict(next);
  } catch (err) {
    console.warn(err);
    return;
  }
  lang = next;
  html.lang = next;
  try { localStorage.setItem('lang', next); } catch { /* stockage indisponible */ }
  // Garde ?lang=… cohérent si présent dans l'URL
  const url = new URL(window.location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
  }
  apply();
  listeners.forEach((cb) => cb(next));
}

export async function initI18n() {
  try {
    dict = await loadDict(lang);
    apply();
  } catch (err) {
    console.warn(err);
  }
}

/** Formatage de dates relatives (« il y a 3 jours ») dans la langue courante. */
export function relativeTime(date) {
  const diff = (new Date(date).getTime() - Date.now()) / 1000;
  const units = [
    ['year', 31536000], ['month', 2592000], ['week', 604800],
    ['day', 86400], ['hour', 3600], ['minute', 60],
  ];
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  for (const [unit, sec] of units) {
    if (Math.abs(diff) >= sec || unit === 'minute') return rtf.format(Math.round(diff / sec), unit);
  }
  return '';
}

export function formatDate(date) {
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date));
}
