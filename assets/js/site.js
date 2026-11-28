/**
 * site.js : éléments communs à toutes les pages.
 * Les liens CV, e-mail et LinkedIn sont écrits en dur dans le HTML (ils marchent sans JS).
 * Le JS ne fait qu'une chose en plus : proposer le CV anglais quand le site est en anglais
 * et que ce CV existe (assets/data/site.json, généré par la CI).
 */
import { CONFIG, ROOT } from './config.js';
import { getLang, onLangChange } from './i18n.js';

export const email = () => CONFIG.email;

async function initCv() {
  let site = {};
  try {
    const res = await fetch(`${ROOT}assets/data/site.json`, { cache: 'no-cache' });
    if (res.ok) site = await res.json();
  } catch { /* hors ligne : on garde le CV français écrit dans le HTML */ }
  const update = (lang) => {
    const path = lang === 'en' && site.cvEn ? CONFIG.cvPath.en : CONFIG.cvPath.fr;
    document.querySelectorAll('a[data-cv]').forEach((a) => a.setAttribute('href', `${ROOT}${path}`));
  };
  onLangChange(update);
  update(getLang());
}

export function initSite() {
  return initCv();
}
