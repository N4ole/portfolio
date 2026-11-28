/**
 * layout.js : header et footer communs.
 * Ils sont déjà insérés dans chaque page par tools/build-html.mjs (vraie navigation
 * sans JavaScript). Repli : si une page n'a pas été construite, on les charge depuis
 * /partials (nécessite un serveur HTTP, fetch ne fonctionne pas en file://).
 */
import { ROOT } from './config.js';

async function fetchPartial(name) {
  const res = await fetch(`${ROOT}partials/${name}.html`);
  if (!res.ok) throw new Error(`partial ${name}: ${res.status}`);
  // {{root}} permet d'écrire des liens valables depuis n'importe quel niveau de page.
  return (await res.text()).replaceAll('{{root}}', ROOT);
}

function markActive(header) {
  const page = document.documentElement.dataset.page || '';
  const section = page.startsWith('project-') ? 'projects' : page;
  header.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === section) link.setAttribute('aria-current', 'page');
  });
}

function initMenu(header) {
  const btn = header.querySelector('[data-menu-toggle]');
  const nav = header.querySelector('#site-nav');
  if (!btn || !nav) return;
  const close = () => {
    btn.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  };
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { close(); btn.focus(); }
  });
  document.addEventListener('click', (e) => { if (!header.contains(e.target)) close(); });
}

export async function loadLayout() {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  const built = header?.querySelector('.site-header__bar') && footer?.querySelector('.site-footer__inner');
  if (built) {
    markActive(header);
    initMenu(header);
    return;
  }
  const [h, f] = await Promise.allSettled([fetchPartial('header'), fetchPartial('footer')]);
  if (header && h.status === 'fulfilled') {
    header.innerHTML = h.value;
    markActive(header);
    initMenu(header);
  }
  if (footer && f.status === 'fulfilled') footer.innerHTML = f.value;
  [h, f].forEach((r) => { if (r.status === 'rejected') console.warn(r.reason); });
}
