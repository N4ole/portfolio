# Portfolio · Eloan Delbroeuve (N4ole)

[![Déploiement](https://github.com/N4ole/portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/deploy.yml)
[![Qualité](https://github.com/N4ole/portfolio/actions/workflows/quality.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/quality.yml)
[![Données GitHub](https://github.com/N4ole/portfolio/actions/workflows/github-data.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/github-data.yml)
[![CodeQL](https://github.com/N4ole/portfolio/actions/workflows/codeql.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/codeql.yml)

👉 **https://n4ole.github.io/portfolio/**

## Ce que c'est

Mon portfolio : je suis étudiant polyvalent à SUPINFO (développement, agents IA, infrastructure). Le site présente mon parcours, mes compétences, mes projets personnels et scolaires, et permet de me contacter pour un stage ou une alternance.

- **Accueil** : présentation, projets phares, technos.
- **À propos** : parcours, ce que je cherche, engagement et langues.
- **Compétences** : un niveau par techno.
- **Projets** : projets personnels, projets réalisés à SUPINFO, activité GitHub en direct.
- **Contact** : formulaire, CV, liens.

## Comment c'est fait

Du HTML, du CSS et du JavaScript **sans framework** : les pages sont servies telles quelles par GitHub Pages.

### Design

Le site suit « Portfolio OS », un design system dessiné sur Figma. Ses couleurs, textes, espacements et rayons sont repris en variables CSS, pour un thème sombre (par défaut) et un thème clair. Polices : Inter et IBM Plex Mono, hébergées avec le site.

### Deux langues

Tous les textes sont dans `assets/i18n/fr.json` et `en.json`. Le français est aussi écrit dans le HTML, pour le référencement et l'affichage sans JavaScript ; l'anglais est appliqué en JavaScript.

### Référencement

Chaque page décrit son contenu à Google en données structurées (JSON-LD : personne, site, fil d'Ariane, fiche de chaque projet). Les robots d'indexation voient toujours la version française. `llms.txt` résume le site pour les assistants IA ; il est à mettre à jour quand un projet est ajouté.

### Sans JavaScript

Le header et le footer, écrits une seule fois dans `partials/`, sont recopiés dans chaque page. La navigation, le formulaire de contact et le CV fonctionnent donc sans JavaScript, qui ajoute les langues, le thème clair, les filtres et les animations.

### Données GitHub

Une GitHub Action génère chaque jour un fichier avec mes dépôts, langages et releases. Les visiteurs lisent ce fichier ; l'API GitHub ne sert que de repli.

### Accessibilité et sécurité

Navigation au clavier, focus visible, contrastes WCAG AA, mouvement réduit respecté. Chaque page publiée a une Content-Security-Policy qui n'autorise que les scripts du site. Mon adresse e-mail n'y figure pas : le contact passe par un formulaire.

### Vérifications automatiques

Chaque modification passe par ces contrôles avant d'être publiée :

| Contrôle | Outil |
|---|---|
| HTML, CSS, JavaScript | html-validate, stylelint, eslint |
| Traductions FR / EN complètes | scripts Node maison |
| Liens cassés | lychee |
| Performance, SEO, bonnes pratiques (≥ 95) | Lighthouse CI |
| Accessibilité (2 thèmes × 2 langues) | axe-core |
| Sécurité du code | CodeQL |

### Arborescence

```
├── *.html                    Pages du site
├── projects/                 Une page par projet
├── partials/                 Header et footer communs
├── assets/
│   ├── css/                  base.css (design system) + un fichier par page
│   ├── js/                   Modules ES : thème, langues, GitHub, formulaire…
│   ├── i18n/                 Textes FR et EN
│   ├── data/                 Données générées
│   ├── img/, fonts/, cv/
├── tools/                    Scripts Node de vérification et de génération
└── .github/workflows/        Contrôles, données GitHub, mise en ligne
```

## Usage de l'IA

Ce site a été codé avec **Claude Code** (agent IA d'Anthropic) ; le pied de page l'indique et l'historique git le montre. Le parcours, les projets et les disponibilités sont les miens.

Les pages des projets dont le dépôt GitHub compte Claude parmi ses contributeurs (LMU Dash, Anonymiseur) portent la mention « Développé avec Claude Code ».

## Licence

**Tous droits réservés.** Le dépôt est public pour être consulté ; son utilisation, sa copie ou sa modification sont interdites sans autorisation écrite. Voir [`LICENSE`](LICENSE).

Éléments de tiers : polices Inter et IBM Plex Mono (SIL Open Font License, voir `assets/fonts/`), icônes des technos [Simple Icons](https://simpleicons.org) (CC0).

© 2026 Eloan Delbroeuve
