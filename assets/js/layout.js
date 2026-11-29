/**
 * layout.js : menu mobile.
 * Le header et le footer sont déjà dans chaque page (tools/build-html.mjs, source : partials/).
 */
export function initLayout() {
  const header = document.getElementById('site-header');
  const btn = header?.querySelector('[data-menu-toggle]');
  const nav = header?.querySelector('#site-nav');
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
