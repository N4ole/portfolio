/** home.js : page d'accueil (chiffres GitHub en direct, pause du bandeau de technos). */
import { ready } from './main.js';
import { initGithub } from './github.js';

await ready;
initGithub();

// WCAG 2.2.2 : tout contenu qui défile seul doit pouvoir être mis en pause.
const marquee = document.querySelector('.marquee');
const toggle = document.querySelector('[data-marquee-toggle]');
if (marquee && toggle) {
  toggle.addEventListener('click', () => {
    const paused = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(paused));
    marquee.classList.toggle('is-paused', paused);
  });
}
