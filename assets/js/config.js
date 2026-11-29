/**
 * config.js : réglages du site regroupés au même endroit.
 * LinkedIn et le CV français sont aussi écrits dans le HTML (partials/, contact.html…)
 * pour fonctionner sans JavaScript : penser à les modifier aux deux endroits.
 */
export const CONFIG = {
  githubUser: 'N4ole',
  siteRepo: 'N4ole/portfolio',
  linkedinUrl: {
    fr: 'https://www.linkedin.com/in/eloan-delbroeuve/',
    en: 'https://www.linkedin.com/in/eloan-delbroeuve/?locale=en-US',
  },
  // Si la version anglaise n'existe pas encore, le CV français est proposé.
  cvPath: {
    fr: 'assets/cv/cv-eloan-delbroeuve.pdf',
    en: 'assets/cv/cv-eloan-delbroeuve-en.pdf',
  },
  // Dépôts mis en avant dans le bloc « GitHub en direct » (étoiles + dernière release)
  featuredRepos: ['LMU-dash', 'anonymat'],
};

/** Racine relative du site pour la page courante ("./", "../" ou absolue sur la 404). */
export const ROOT = document.documentElement.dataset.root || './';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
