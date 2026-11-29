/**
 * site.js : éléments communs à toutes les pages :
 *  - bouton CV affiché seulement si le PDF est présent (voir assets/data/site.json) ;
 *  - liens LinkedIn dans la langue du site (voir config.js).
 */
import { CONFIG, ROOT } from './config.js';
import { getLang, onLangChange } from './i18n.js';

function initLinkedin() {
  const url = CONFIG.linkedinUrl[getLang()];
  document.querySelectorAll('[data-linkedin]').forEach((el) => {
    const link = el.matches('a') ? el : el.querySelector('a');
    if (link && url) {
      link.href = url;
      link.target = '_blank';
      link.rel = 'me noopener';
    }
    el.hidden = !url;
  });
}

/**
 * site.json est (re)généré par la CI : { "cv": true } quand le PDF existe.
 * On évite ainsi une requête 404 vers un CV absent (erreur console + lien cassé).
 */
async function initCv() {
  let hasCv = false;
  try {
    const res = await fetch(`${ROOT}assets/data/site.json`, { cache: 'no-cache' });
    if (res.ok) hasCv = Boolean((await res.json()).cv);
  } catch { /* hors ligne : on garde le bouton masqué */ }
  document.querySelectorAll('[data-cv]').forEach((el) => { el.hidden = !hasCv; });
  document.querySelectorAll('[data-cv-fallback]').forEach((el) => { el.hidden = hasCv; });
  document.querySelectorAll('[data-cv] a, a[data-cv]').forEach((a) => {
    a.setAttribute('href', `${ROOT}${CONFIG.cvPath}`);
  });
}

export function initSite() {
  initLinkedin();
  onLangChange(initLinkedin);
  return initCv();
}
