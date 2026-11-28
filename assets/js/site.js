/**
 * site.js : éléments communs à toutes les pages :
 *  - adresse e-mail assemblée en JS (jamais en clair dans le HTML) ;
 *  - bouton CV affiché seulement si le PDF est présent (voir assets/data/site.json) ;
 *  - emplacement LinkedIn activable depuis config.js.
 */
import { CONFIG, ROOT } from './config.js';

export const email = () => `${CONFIG.emailUser}@${CONFIG.emailDomain.join('.')}`;

function initEmail() {
  const addr = email();
  document.querySelectorAll('[data-email]').forEach((el) => {
    el.setAttribute('href', `mailto:${addr}`);
    const label = el.querySelector('[data-email-text]');
    if (label) label.textContent = addr;
  });
}

function initLinkedin() {
  if (!CONFIG.linkedinUrl) return;
  document.querySelectorAll('[data-linkedin]').forEach((el) => {
    const link = el.matches('a') ? el : el.querySelector('a');
    if (link) {
      link.href = CONFIG.linkedinUrl;
      link.target = '_blank';
      link.rel = 'me noopener';
    }
    el.hidden = false;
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
  initEmail();
  initLinkedin();
  return initCv();
}
