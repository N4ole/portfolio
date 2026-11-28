/** project.js : pages projet (sommaire actif + étoiles/release en direct). */
import { ready } from './main.js';
import { initGithub } from './github.js';

await ready;

// Met en évidence la section en cours de lecture dans le sommaire.
const links = new Map([...document.querySelectorAll('.project-toc a')].map((a) => [a.hash.slice(1), a]));
if (links.size && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.remove('is-active'));
      links.get(entry.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  links.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
}

if (document.querySelector('[data-gh-repo]')) initGithub();
