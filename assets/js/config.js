/**
 * config.js : réglages du site regroupés au même endroit.
 * LinkedIn : une adresse par langue du site ; laisser vide pour masquer les liens.
 */
export const CONFIG = {
  githubUser: 'N4ole',
  siteRepo: 'N4ole/portfolio',
  linkedinUrl: {
    fr: 'https://www.linkedin.com/in/eloan-delbroeuve/',
    en: 'https://www.linkedin.com/in/eloan-delbroeuve/?locale=en-US',
  },
  cvPath: 'assets/cv/cv-eloan-delbroeuve.pdf',
  // Dépôts mis en avant dans le bloc « GitHub en direct » (étoiles + dernière release)
  featuredRepos: ['LMU-dash', 'anonymat'],
};

/** Racine relative du site pour la page courante ("./", "../" ou absolue sur la 404). */
export const ROOT = document.documentElement.dataset.root || './';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
