/**
 * theme.js : switch mode clair / sombre.
 * Le thème initial est déjà posé par le script inline du <head> (aucun flash).
 * Ici : bouton, mémorisation, suivi du système tant qu'aucun choix n'est fait.
 */
import { t, onLangChange } from './i18n.js';

const html = document.documentElement;
const COLORS = { light: '#f7f7fb', dark: '#0b0b1a' };

const current = () => (html.dataset.theme === 'dark' ? 'dark' : 'light');

function updateUi() {
  const isDark = current() === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', t(isDark ? 'theme.toLight' : 'theme.toDark'));
    btn.setAttribute('title', t(isDark ? 'theme.toLight' : 'theme.toDark'));
  });
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute('content', COLORS[current()]);
  });
}

export function setTheme(theme, { persist = true } = {}) {
  html.classList.add('theme-transition');
  html.dataset.theme = theme;
  if (persist) {
    try { localStorage.setItem('theme', theme); } catch { /* stockage indisponible */ }
  }
  updateUi();
  window.clearTimeout(setTheme.timer);
  setTheme.timer = window.setTimeout(() => html.classList.remove('theme-transition'), 500);
  document.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
}

export function initTheme() {
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(current() === 'dark' ? 'light' : 'dark'));
  });
  // Tant que l'utilisateur n'a rien choisi, on suit le système en direct.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let stored = null;
    try { stored = localStorage.getItem('theme'); } catch { /* ignoré */ }
    if (!stored) setTheme(e.matches ? 'dark' : 'light', { persist: false });
  });
  onLangChange(updateUi);
  updateUi();
}
