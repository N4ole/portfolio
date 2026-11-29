/**
 * theme.js : switch mode clair / sombre.
 * Le thème initial est déjà posé par le script inline du <head> (aucun flash).
 * Sombre par défaut ; ici : bouton et mémorisation du choix.
 */
import { t, onLangChange } from './i18n.js';

const html = document.documentElement;
const COLORS = { light: '#f5f7f4', dark: '#101713' };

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

export function setTheme(theme) {
  html.classList.add('theme-transition');
  html.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch { /* stockage indisponible */ }
  updateUi();
  window.clearTimeout(setTheme.timer);
  setTheme.timer = window.setTimeout(() => html.classList.remove('theme-transition'), 500);
  document.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
}

export function initTheme() {
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(current() === 'dark' ? 'light' : 'dark'));
  });
  onLangChange(updateUi);
  updateUi();
}
