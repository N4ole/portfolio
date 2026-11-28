/**
 * main.js : point d'entrée commun à toutes les pages (module, donc différé).
 * Ordre : header/footer + dictionnaire en parallèle → traductions → thème →
 * éléments communs → animations. Les scripts de page importent `ready`.
 */
import { initI18n, apply, setLang, getLang, onLangChange } from './i18n.js';
import { initTheme } from './theme.js';
import { loadLayout } from './layout.js';
import { initAnimations } from './animations.js';
import { initSite } from './site.js';

function initLangSwitch() {
  const update = () => {
    // Texte masqué (et non aria-label) : le nom accessible garde le texte visible « FR EN ».
    document.querySelectorAll('[data-lang-label]').forEach((label) => {
      label.textContent = getLang() === 'fr' ? '(Switch to English)' : '(passer en français)';
    });
  };
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(getLang() === 'fr' ? 'en' : 'fr'));
  });
  onLangChange(update);
  update();
}

async function boot() {
  await Promise.all([loadLayout(), initI18n()]);
  apply(); // le header/footer viennent d'arriver : on les traduit aussi
  document.documentElement.classList.remove('i18n-wait');
  initTheme();
  initLangSwitch();
  const site = initSite();
  initAnimations();
  document.documentElement.classList.add('js-ok'); // désarme le filet de sécurité du <head>
  await site;
  document.dispatchEvent(new CustomEvent('app:ready'));
}

export const ready = boot();
