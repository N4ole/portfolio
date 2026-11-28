/** projects.js : filtres animés par catégorie + bloc « GitHub en direct ». */
import { ready } from './main.js';
import { t, onLangChange } from './i18n.js';
import { initGithub } from './github.js';
import { prefersReducedMotion } from './config.js';

await ready;

const buttons = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-projects] .project-card')];
const counter = document.querySelector('[data-filter-count]');

function updateCount() {
  const n = cards.filter((c) => !c.classList.contains('is-filtered-out')).length;
  if (counter) counter.textContent = t('projects.count', { n });
}

function applyFilter(filter) {
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  cards.forEach((card, i) => {
    const show = filter === 'all' || card.dataset.cats.split(' ').includes(filter);
    const wasHidden = card.classList.contains('is-filtered-out');
    card.classList.toggle('is-filtered-out', !show);
    card.classList.add('is-visible'); // une carte filtrée n'attend plus le scroll
    if (show && wasHidden && !prefersReducedMotion()) {
      card.classList.remove('is-entering');
      card.style.animationDelay = `${i * 40}ms`;
      void card.offsetWidth; // relance l'animation
      card.classList.add('is-entering');
    }
  });
  updateCount();
  const url = new URL(window.location.href);
  if (filter === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', filter);
  history.replaceState(null, '', url);
}

buttons.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
onLangChange(updateCount);

const initial = new URLSearchParams(window.location.search).get('cat');
if (initial && buttons.some((b) => b.dataset.filter === initial)) applyFilter(initial);
else updateCount();

initGithub({ live: true });
