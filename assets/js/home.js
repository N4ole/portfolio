/** home.js : page d'accueil (chiffres GitHub en direct). */
import { ready } from './main.js';
import { initGithub } from './github.js';

await ready;
initGithub();
