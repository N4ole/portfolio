/**
 * site.js : éléments communs à toutes les pages.
 * Les liens LinkedIn et CV sont écrits en dur dans le HTML (ils marchent sans JS).
 * Le JS les adapte seulement à la langue du site.
 */
import { CONFIG, ROOT } from './config.js';
import { getLang, onLangChange } from './i18n.js';

function initLinkedin() {
  document.querySelectorAll('a[data-linkedin]').forEach((a) => { a.href = CONFIG.linkedinUrl[getLang()]; });
}

/** CV anglais seulement s'il existe (assets/data/site.json, généré par la CI). */
async function initCv() {
  let site = {};
  try {
    const res = await fetch(`${ROOT}assets/data/site.json`, { cache: 'no-cache' });
    if (res.ok) site = await res.json();
  } catch { /* hors ligne : on garde le CV français écrit dans le HTML */ }
  const update = () => {
    const path = getLang() === 'en' && site.cvEn ? CONFIG.cvPath.en : CONFIG.cvPath.fr;
    document.querySelectorAll('a[data-cv]').forEach((a) => a.setAttribute('href', `${ROOT}${path}`));
  };
  onLangChange(update);
  update();
}

export function initSite() {
  initLinkedin();
  onLangChange(initLinkedin);
  return initCv();
}
