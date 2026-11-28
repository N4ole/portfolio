# Portfolio · Eloan Delbroeuve (N4ole)

[![Déploiement](https://github.com/N4ole/portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/deploy.yml)
[![Qualité](https://github.com/N4ole/portfolio/actions/workflows/quality.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/quality.yml)
[![Données GitHub](https://github.com/N4ole/portfolio/actions/workflows/github-data.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/github-data.yml)
[![CodeQL](https://github.com/N4ole/portfolio/actions/workflows/codeql.yml/badge.svg)](https://github.com/N4ole/portfolio/actions/workflows/codeql.yml)

👉 **https://n4ole.github.io/portfolio/**

Mon portfolio : HTML, CSS et JavaScript **vanilla**, sans framework et sans build. Le dossier est servi tel quel par GitHub Pages.
Bilingue FR/EN, thème clair/sombre, glassmorphism, accessible (WCAG AA) et vérifié automatiquement à chaque push.

---

## Sommaire

- [Lancer le site en local](#lancer-le-site-en-local)
- [Arborescence](#arborescence)
- [Modifier les textes (FR / EN)](#modifier-les-textes-fr--en)
- [Ajouter un projet](#ajouter-un-projet)
- [Mettre à jour le CV](#mettre-à-jour-le-cv)
- [Activer le formulaire de contact (Formspree)](#activer-le-formulaire-de-contact-formspree)
- [Ajouter LinkedIn](#ajouter-linkedin)
- [GitHub Actions](#github-actions)
- [Usage de l'IA](#usage-de-lia)
- [Réglages à faire une fois sur GitHub](#réglages-à-faire-une-fois-sur-github)

---

## Lancer le site en local

Le header et le footer sont chargés avec `fetch`, qui **ne fonctionne pas en `file://`**.
Il faut donc un petit serveur local :

```bash
python -m http.server 8080
```

Puis ouvrir http://localhost:8080. Avec Node, `npm run serve` fait la même chose.

Pour lancer les vérifications de la CI en local (facultatif) :

```bash
npm install
npm run lint        # HTML, CSS, JS + clés i18n
npm run a11y        # accessibilité (le serveur local doit tourner)
```

## Arborescence

```
├── index.html, about.html, skills.html, projects.html, contact.html, 404.html
├── projects/                 Une page par projet (même gabarit)
├── partials/                 header.html et footer.html (écrits une seule fois)
├── assets/
│   ├── css/                  base.css (thèmes, composants) + un fichier par page
│   ├── js/                   modules ES : theme, i18n, layout, animations, github, contact…
│   ├── i18n/                 fr.json et en.json : TOUS les textes du site
│   ├── data/                 github.json (généré par la CI) et site.json (présence du CV)
│   ├── img/                  favicon, monogramme, image Open Graph, icônes des technos
│   ├── fonts/                Inter et JetBrains Mono (auto-hébergées)
│   └── cv/                   ← déposer le CV ici
├── tools/                    scripts Node utilisés par la CI (jamais servis aux visiteurs)
└── .github/                  workflows, Dependabot, modèles d'issues et de PR
```

`package.json` ne sert **qu'aux outils de CI** (eslint, stylelint, html-validate, Lighthouse, axe).
Le site publié n'en dépend pas : `deploy.yml` ne publie que les fichiers HTML, `assets/`, `partials/`, `robots.txt` et `sitemap.xml`.

## Modifier les textes (FR / EN)

Tous les textes sont dans **`assets/i18n/fr.json`** et **`assets/i18n/en.json`**. Les deux fichiers ont exactement les mêmes clés.

1. Modifier la valeur dans `fr.json` **et** dans `en.json` (même clé).
2. Lancer `npm run i18n:sync`. Ce script recopie le français dans le HTML, qui sert de texte de repli sans JavaScript et de contenu pour le référencement.
3. Commiter.

Dans le HTML, un texte traduit ressemble à ceci :

```html
<p data-i18n="home.hero.tagline">…</p>                    <!-- texte simple -->
<li data-i18n-html="avail.internship">…</li>              <!-- texte avec <strong>, <a>… -->
<meta name="description" data-i18n-attr="content:meta.home.desc">  <!-- attribut -->
```

La CI vérifie que les deux fichiers ont les mêmes clés, qu'aucune valeur n'est vide, que chaque clé utilisée dans le HTML existe et que le HTML est bien synchronisé.

Le choix de langue est mémorisé dans `localStorage`. On peut forcer une langue avec `?lang=en` ou `?lang=fr` dans l'URL (c'est ce qu'utilisent les balises `hreflang`).

## Ajouter un projet

1. Copier une page existante, par exemple `projects/homelab.html` → `projects/mon-projet.html`.
2. Dans la copie, remplacer toutes les clés `p.homelab.` par `p.mon-projet.`, et `data-page="project-homelab"` / `meta.project-homelab` par `project-mon-projet`.
3. Ajouter les textes correspondants dans `fr.json` et `en.json`, sous `p.mon-projet` (titre, résumé, contexte, etc.) et `meta.project-mon-projet` (titre et description de la page).
4. Ajouter une carte dans `projects.html`. Copier un `<article class="… project-card …">` et adapter `data-cats` (`infra`, `web`, `software`) : ce sont les catégories des filtres.
5. Mettre à jour les liens « Projet précédent / suivant » des pages voisines.
6. `npm run i18n:sync`, puis `npm run lint`.

Le sitemap est régénéré automatiquement au déploiement.

> ⚠️ Règle d'or : aucune adresse IP, aucun port, aucun nom de conteneur ni identifiant interne du réseau.
> Les schémas restent génériques (SVG dans la page, couleurs liées au thème via les classes `dg-*`).

**Captures d'écran** : remplacer un bloc `<div class="placeholder">…</div>` par :

```html
<figure class="glass card reveal">
  <img src="../assets/img/projects/homelab-1.webp" width="1600" height="900" loading="lazy"
       alt="…" data-i18n-attr="alt:p.homelab.shot1">
</figure>
```

Une image PNG ou JPEG ajoutée dans une pull request est **convertie automatiquement en WebP** par la CI.

## Mettre à jour le CV

Déposer le PDF dans `assets/cv/` sous le nom exact **`cv-eloan-delbroeuve.pdf`**, puis pousser sur `main`.
Au déploiement, la CI détecte le fichier (`assets/data/site.json` → `"cv": true`) et les boutons « Télécharger mon CV » apparaissent sur tout le site.
Tant que le fichier est absent, ces boutons restent masqués : on voit à la place « Me contacter ».

Pour voir le bouton en local : `node tools/site-data.mjs` (puis ne pas commiter `site.json`, la CI s'en charge).

## Activer le formulaire de contact (Formspree)

Tant que l'endpoint est vide, la page Contact affiche un bouton e-mail (`mailto:`) à la place du formulaire.

1. Aller sur **https://formspree.io** et cliquer sur **Get Started** (gratuit, jusqu'à 50 envois par mois).
2. Créer un compte avec l'adresse e-mail qui doit **recevoir** les messages, puis confirmer cette adresse via le lien reçu.
3. Dans le tableau de bord : **+ New Form**. Lui donner un nom (ex. « Portfolio »), choisir l'adresse de réception, puis **Create Form**.
4. Formspree affiche l'**endpoint** du formulaire, de la forme `https://formspree.io/f/abcdwxyz`. Le copier.
5. Ouvrir **`assets/js/contact.js`** et coller l'URL dans la constante en haut du fichier :
   ```js
   export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/abcdwxyz';
   ```
6. Commiter et pousser. Le formulaire apparaît : validation côté client, honeypot anti-spam (`_gotcha`), messages de succès et d'erreur animés, sans rechargement.
7. Conseillé : dans les réglages du formulaire Formspree, ajouter `n4ole.github.io` dans **Restrict to domain** pour que personne ne puisse utiliser l'endpoint ailleurs.

Le premier message envoyé peut demander une confirmation dans la boîte mail : c'est normal.

## Ajouter LinkedIn

Dans `assets/js/config.js`, renseigner `linkedinUrl`. Les liens LinkedIn du footer et de la page Contact apparaissent automatiquement.

L'adresse e-mail n'est jamais écrite en clair dans le HTML : elle est assemblée en JavaScript au chargement (`emailUser` + `emailDomain` dans `config.js`).

## GitHub Actions

| Workflow | Quand | Ce qu'il fait |
|---|---|---|
| **Qualité** (`quality.yml`) | chaque push (hors `main`) et chaque pull request | html-validate, stylelint, eslint, clés i18n identiques, liens cassés (lychee), Lighthouse CI (échec sous 95, rapport en artefact), accessibilité axe-core (2 thèmes × 2 langues) |
| **Déploiement** (`deploy.yml`) | chaque push sur `main` | relance toutes les vérifications ; si elles passent, régénère les données GitHub, le sitemap et la présence du CV, puis publie sur GitHub Pages |
| **Données GitHub** (`github-data.yml`) | tous les jours à 05:17 UTC | régénère `assets/data/github.json` (dépôts, langages, étoiles, releases), commite seulement si ça a changé, puis relance le déploiement |
| **Optimisation des images** (`images.yml`) | PR qui touche `assets/img/` | convertit les PNG/JPEG en WebP et commite le résultat dans la PR |
| **Release** (`release.yml`) | tag `vX.Y.Z` | crée une GitHub Release avec un changelog généré depuis les commits (Conventional Commits) |
| **CodeQL** (`codeql.yml`) | push sur `main`, PR, chaque lundi | analyse de sécurité du JavaScript et des workflows |
| **Dependabot** | chaque lundi | met à jour les Actions et les outils npm de CI |

Toutes les Actions sont épinglées sur un SHA de commit précis (avec la version en commentaire), avec des `permissions:` minimales par workflow.

### Déclencher une Action à la main

Onglet **Actions** du dépôt → choisir le workflow (*Déploiement*, *Données GitHub*, *Qualité* ou *CodeQL*) → **Run workflow** → branche `main` → **Run workflow**.

Avec le terminal, si `gh` est installé :

```bash
gh workflow run github-data.yml
```

### Publier une version

```bash
git tag v1.1.0
```

```bash
git push origin v1.1.0
```

Pour un changelog propre, écrire les commits au format Conventional Commits : `feat: …`, `fix: …`, `docs: …`, `ci: …`, `chore: …`.

## Usage de l'IA

Ce site a été codé avec **Claude Code** (agent IA d'Anthropic). Je préfère le dire clairement : l'historique git le montre de toute façon (commits signés `Claude` ou `Co-Authored-By: Claude`), et le pied de page du site l'indique.

**Ce qui a été généré avec Claude Code** (d'après l'historique git) :

- la structure du projet, les pages HTML, le CSS (thèmes, glassmorphism) et les modules JavaScript (i18n, thème, animations, bloc GitHub, formulaire) ;
- les outils Node de `tools/` et tous les workflows GitHub Actions ;
- le premier jet des textes FR/EN et ce README ;
- les correctifs issus de la revue du portfolio (branche `fix/revue-portfolio`).

**Ce que j'ai fourni, décidé, relu ou corrigé moi-même** :

- le contenu de fond : mon parcours, mes projets, ce que j'y ai fait, mes disponibilités, mon CV, mon compte Formspree et mon profil LinkedIn ;
- TODO(eloan) : les choix que j'ai imposés (structure, ton, ce qu'on montre ou pas, sécurité) ;
- TODO(eloan) : ce que j'ai relu ligne à ligne, ce que j'ai corrigé à la main et ce que je saurais refaire seul.

**Comment je vérifie** :

- la CI bloque toute fusion sur `main` si un contrôle échoue : validation HTML, stylelint, eslint, clés i18n FR/EN identiques, liens cassés, Lighthouse ≥ 95, accessibilité axe-core (voir [GitHub Actions](#github-actions)) ;
- chaque changement passe par une pull request ;
- TODO(eloan) : ma relecture (ce que je regarde en priorité, tests manuels dans le navigateur, mode sans JS…).

Chaque page projet a aussi un bloc « Ma part / part de l'IA » pour le projet concerné.

## Réglages à faire une fois sur GitHub

Ces réglages ne peuvent pas être faits par un fichier du dépôt :

1. **Activer GitHub Pages** : *Settings → Pages → Build and deployment → Source : **GitHub Actions***.
   Puis *Settings → Environments → `github-pages` → Deployment branches and tags* : vérifier que **`main`** est dans la liste, sinon le déploiement est refusé.
2. **Description, site et topics** : sur la page d'accueil du dépôt, roue dentée ⚙️ à côté de *About* :
   - Description : `Portfolio d'Eloan Delbroeuve (N4ole) : HTML/CSS/JS vanilla, bilingue, thème clair/sombre, déployé par GitHub Actions.`
   - Website : `https://n4ole.github.io/portfolio/` (ou cocher *Use your GitHub Pages website*)
   - Topics : `portfolio`, `github-pages`, `vanilla-js`, `html`, `css`, `glassmorphism`, `i18n`, `github-actions`, `accessibility`
3. **Sécurité** : *Settings → Code security* (ou *Advanced Security*) : activer **Dependabot alerts**, **Dependabot security updates**, **Secret scanning** et **Push protection**. CodeQL tourne déjà via `codeql.yml` ; si GitHub propose le « default setup », le laisser désactivé pour éviter un doublon.
4. **Protection de la branche `main`** : *Settings → Rules → Rulesets → New branch ruleset* :
   - Target : *Include by pattern* → `main` ; *Enforcement : Active* ;
   - cocher **Require a pull request before merging** ;
   - cocher **Require status checks to pass**, puis ajouter les checks de *Qualité* : `Lint HTML / CSS / JS + i18n`, `Liens cassés (lychee)`, `Lighthouse CI (≥ 95)`, `Accessibilité (axe, 2 thèmes × 2 langues)` (ils apparaissent dans la liste après un premier passage de la CI) ;
   - cocher **Block force pushes**.

   Le workflow quotidien *Données GitHub* pousse directement sur `main`. La règle bloque ce push : il le signale par un avertissement et relance quand même le déploiement, qui régénère les données, donc le site reste à jour. Sur un dépôt personnel, GitHub n'autorise pas **GitHub Actions** dans la *Bypass list* (seulement dans une organisation) : c'est donc le fonctionnement normal.

---

© 2026 Eloan Delbroeuve. Polices : Inter et JetBrains Mono (SIL Open Font License, voir `assets/fonts/`). Icônes des technos : [Simple Icons](https://simpleicons.org) (CC0).
