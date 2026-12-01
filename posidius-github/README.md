# Posidius Production : site web

Site vitrine de Posidius Production (photographie, vidéographie et production audiovisuelle, Abomey-Calavi, Bénin).
HTML, CSS et JavaScript, sans framework. Hébergé sur Vercel, déployé depuis ce dépôt GitHub.

Première mise en ligne : voir [MISE-EN-LIGNE.md](MISE-EN-LIGNE.md).

## Structure

```
site/               pages HTML, assets/css, assets/js, assets/img
scripts/build.mjs   construit le site avant publication (adresse, sitemap, robots)
vercel.json         configuration Vercel (build, sécurité, cache)
```

Seul `site/` se modifie. `dist/` est créé à chaque déploiement et n'est jamais enregistré dans le dépôt.

## Mettre le site à jour

Chaque modification enregistrée sur la branche `main` redéploie automatiquement le site.

- **Un texte ou une page** : modifier le fichier `.html` dans `site/`.
- **Une image** : remplacer le fichier dans `site/assets/img/` en gardant exactement le même nom.
  Les navigateurs gardent les images 7 jours : l'ancienne version peut rester visible un moment.
- **Une nouvelle page** : créer le fichier `.html` dans `site/` (il est ajouté seul au plan du site), puis copier
  dans son `<head>` les balises `canonical` et `og:url` d'une page existante en adaptant le nom (`__SITE_URL__/nom-de-la-page.html`).

## Tester en local (facultatif, Node.js 18 ou plus)

```
# macOS / Linux
SITE_URL=http://localhost:3000 node scripts/build.mjs && npx serve dist

# Windows (PowerShell)
$env:SITE_URL="http://localhost:3000"; node scripts/build.mjs; npx serve dist
```

## À savoir avant d'ajouter un outil externe

`vercel.json` contient une politique de sécurité (CSP) qui n'autorise que les fichiers du site, Google Fonts et Google Maps.
Un nouvel outil (mesure d'audience, chat, vidéo, autre police) est bloqué tant que son adresse n'est pas ajoutée à la ligne
`Content-Security-Policy`.

Le petit script du `<head>` (`classList.add('js')`) est autorisé par son empreinte `sha256-…` : si vous le modifiez,
l'empreinte doit être recalculée.
