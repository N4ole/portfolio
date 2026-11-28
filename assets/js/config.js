/**
 * config.js : réglages du site regroupés au même endroit.
 * Pour activer LinkedIn plus tard : renseigner LINKEDIN_URL (les liens apparaissent tout seuls).
 */
export const CONFIG = {
  githubUser: 'N4ole',
  siteRepo: 'N4ole/portfolio',
  // L'adresse e-mail n'est jamais écrite en clair dans le HTML : elle est assemblée au chargement.
  emailUser: 'eloandb',
  emailDomain: ['icloud', 'com'],
  linkedinUrl: 'https://www.linkedin.com/in/eloan-delbroeuve/', // ex. 'https://www.linkedin.com/in/ton-profil/'
  cvPath: 'assets/cv/cv-eloan-delbroeuve.pdf',
  // Dépôts mis en avant dans le bloc « GitHub en direct » (étoiles + dernière release)
  featuredRepos: ['LMU-dash', 'anonymat'],
};

/** Racine relative du site pour la page courante ("./", "../" ou absolue sur la 404). */
export const ROOT = document.documentElement.dataset.root || './';

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
