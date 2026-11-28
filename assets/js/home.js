/**
 * home.js : page d'accueil (chiffres GitHub en direct, terminal tapé, bandeau de technos).
 */
import { ready } from './main.js';
import { initGithub } from './github.js';
import { onLangChange } from './i18n.js';
import { prefersReducedMotion } from './config.js';

await ready;
initGithub();

/**
 * Terminal : les commandes se tapent une seule fois au chargement.
 * Le HTML contient déjà tout le texte (lisible sans JS, ou avec prefers-reduced-motion).
 * Un clic, une touche ou un changement de langue affichent tout immédiatement.
 */
function typeTerminal() {
  const code = document.querySelector('.terminal__body code');
  if (!code || prefersReducedMotion()) return;
  const pre = code.parentElement;
  const finalHtml = code.innerHTML;
  const lines = finalHtml.split('\n');
  let stopped = false;

  pre.style.minHeight = `${pre.offsetHeight}px`; // pas de décalage de mise en page pendant la saisie
  pre.setAttribute('aria-busy', 'true');
  code.textContent = '';

  const end = (restore) => {
    if (stopped) return;
    stopped = true;
    if (restore) code.innerHTML = finalHtml;
    pre.style.minHeight = '';
    pre.removeAttribute('aria-busy');
    document.removeEventListener('keydown', skip);
    pre.removeEventListener('pointerdown', skip);
  };
  const skip = () => end(true);
  document.addEventListener('keydown', skip);
  pre.addEventListener('pointerdown', skip);
  onLangChange(() => end(false)); // le dictionnaire vient de réécrire le terminal en entier

  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

  (async () => {
    await wait(350);
    for (const [i, html] of lines.entries()) {
      if (stopped) return;
      const line = document.createElement('span');
      line.innerHTML = html;
      const isCommand = line.firstElementChild?.classList.contains('t-p');
      const typed = isCommand ? line.lastChild : null;
      const text = typed?.nodeType === Node.TEXT_NODE ? typed.textContent : '';
      if (text) typed.textContent = '';
      code.append(line);
      if (i < lines.length - 1) code.append('\n');
      for (const ch of text) {
        if (stopped) return;
        typed.textContent += ch;
        await wait(24);
      }
      await wait(isCommand ? 140 : 50);
    }
    end(true);
  })();
}

typeTerminal();

/* Liste des technos : repliée sur mobile, ouverte ailleurs (sans JS, elle reste ouverte). */
const details = document.querySelector('[data-stack-details]');
if (details) {
  const mobile = window.matchMedia('(width < 700px)');
  const sync = () => { details.open = !mobile.matches; };
  sync();
  mobile.addEventListener('change', sync);
}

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
