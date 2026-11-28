/**
 * animations.js : apparitions au scroll, compteurs animés, reflet des cartes.
 * Tout est désactivé ou réduit avec prefers-reduced-motion: reduce.
 */
import { prefersReducedMotion } from './config.js';

let revealObserver;
let counterObserver;

/** Observe un élément .reveal (utilisable pour du contenu ajouté dynamiquement). */
export function observeReveal(el) {
  if (!revealObserver) { el.classList.add('is-visible'); return; }
  revealObserver.observe(el);
}

function format(n, decimals, locale) {
  return n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Anime un compteur de 0 à data-count, une seule fois. */
export function animateCounter(el) {
  const target = Number(el.dataset.count);
  if (Number.isNaN(target)) return;
  const decimals = Number(el.dataset.decimals || 0);
  const locale = document.documentElement.lang;
  if (prefersReducedMotion()) { el.textContent = format(target, decimals, locale); return; }
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - p) ** 3;
    el.textContent = format(target * eased, decimals, locale);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Prépare un compteur : il partira de 0 quand il deviendra visible. */
export function observeCounter(el) {
  if (el.dataset.counted) return;
  if (!counterObserver || prefersReducedMotion()) { animateCounter(el); el.dataset.counted = '1'; return; }
  counterObserver.observe(el);
}

function initCardSheen() {
  if (prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.card--interactive');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

export function initAnimations() {
  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = '1';
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
  }

  document.querySelectorAll('.reveal').forEach(observeReveal);
  // data-count-from : le total est compté dans la page (ex. le bandeau de technos), jamais tapé à la main.
  document.querySelectorAll('[data-count-from]').forEach((el) => {
    el.dataset.count = String(document.querySelectorAll(el.dataset.countFrom).length);
  });
  document.querySelectorAll('[data-count]').forEach(observeCounter);
  initCardSheen();
}
