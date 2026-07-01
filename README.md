# StreamWorld TV

Application web de streaming TV en direct (multi-bouquets, multi-supports), 100% statique — aucun backend requis.

## Structure

```
.
├── index.html   → l'application complète (HTML + CSS + JS)
├── sw.js        → service worker (mise en cache / PWA)
└── README.md
```

## Lancer en local

Il suffit d'ouvrir `index.html` dans un navigateur, ou de servir le dossier avec un petit serveur statique, par exemple :

```bash
npx serve .
```

## Déploiement sur Vercel

Ce projet est 100% statique : aucune configuration de build n'est nécessaire.

1. Pousser ce dépôt sur GitHub.
2. Sur [vercel.com](https://vercel.com), cliquer sur **Add New → Project**.
3. Importer le dépôt GitHub.
4. Laisser **Framework Preset** sur **Other** et les champs de build vides.
5. Cliquer sur **Deploy**.

Chaque `git push` sur la branche principale redéploiera automatiquement le site.
