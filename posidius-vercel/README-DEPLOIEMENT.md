# Mise en ligne de Posidius Production sur Vercel

## Contenu du projet

```
posidius-vercel/
├── site/                  ← le site (pages HTML, assets/css, assets/js, assets/img)
├── scripts/build.mjs      ← construit le site avant publication (voir plus bas)
├── vercel.json            ← configuration Vercel (build, sécurité, cache)
├── package.json
└── .gitignore
```

Vous modifiez uniquement le dossier `site/`. Le dossier `dist/` est créé par Vercel à chaque
déploiement : ne le créez pas et ne le modifiez pas.

## Ce que fait le build

À chaque déploiement, `scripts/build.mjs` :

1. copie `site/` vers `dist/` (seul `dist/` est publié : les scripts et la configuration ne sont jamais accessibles en ligne) ;
2. remplace `__SITE_URL__` par l'adresse réelle du site dans les balises `canonical` et d'aperçu de partage (`og:url`, `og:image`) ;
3. génère `sitemap.xml` et `robots.txt` avec cette adresse.

L'adresse est celle fournie automatiquement par Vercel (votre domaine personnalisé s'il existe, sinon l'adresse en `.vercel.app`).
Pour imposer une adresse précise, ajoutez la variable d'environnement `SITE_URL` dans Vercel
(Settings → Environment Variables), par exemple `https://www.votre-domaine.com`.

## Méthode recommandée : GitHub + Vercel

1. Créez un dépôt GitHub (privé ou public) et envoyez-y **tout le contenu de ce dossier** (le dossier `site/` doit être à la racine du dépôt) :
   ```
   git init
   git add .
   git commit -m "Site Posidius Production"
   git branch -M main
   git remote add origin https://github.com/VOTRE-COMPTE/posidius-production.git
   git push -u origin main
   ```
2. Sur vercel.com : **Add New… → Project**, choisissez le dépôt, puis **Deploy**.
   Ne changez aucun réglage : tout est lu dans `vercel.json`.
3. Quand le déploiement est terminé, ouvrez l'adresse `.vercel.app` fournie et faites la vérification ci-dessous.

Ensuite, chaque modification envoyée sur la branche `main` met le site à jour automatiquement.

## Autre méthode : Vercel CLI (sans GitHub)

```
npm install -g vercel
vercel login
vercel          # premier déploiement de test
vercel --prod   # mise en production
```

## Brancher votre nom de domaine

1. Vercel : votre projet → **Settings → Domains → Add**, saisissez votre domaine.
2. Chez votre registraire, créez les enregistrements DNS exactement tels que Vercel les affiche.
3. Une fois le domaine validé, lancez un nouveau déploiement (**Deployments → … → Redeploy**) pour que les balises `canonical`, l'aperçu de partage et le plan du site utilisent votre domaine.
   Si ce n'est pas le cas, définissez `SITE_URL` (voir plus haut) et redéployez.

## Vérifications après la mise en ligne

- [ ] Les 8 pages s'ouvrent et les images s'affichent.
- [ ] Une adresse inexistante (ex. `/test`) affiche la page « Page introuvable ».
- [ ] Le bouton « Demander un devis » de l'en-tête mène à la page Contact ; les autres boutons ouvrent WhatsApp.
- [ ] Le formulaire ouvre WhatsApp avec le message prérempli (à tester sur téléphone).
- [ ] La carte de la page Contact s'affiche.
- [ ] `votre-adresse/sitemap.xml` et `votre-adresse/robots.txt` répondent.
- [ ] Aperçu de partage : collez l'adresse dans WhatsApp ou dans l'outil de débogage de Facebook (la mise en cache peut demander quelques minutes).
- [ ] Google Search Console : ajoutez le site et envoyez `sitemap.xml`.

## Mettre à jour le site

- **Changer une image** : remplacez le fichier dans `site/assets/img/` en gardant exactement le même nom. Les images sont mises en cache 7 jours par les navigateurs : un visiteur peut voir l'ancienne version pendant ce délai.
- **Changer un texte ou une page** : modifiez le fichier HTML dans `site/`.
- **Ajouter une page** : créez le fichier `.html` dans `site/` (il est ajouté automatiquement au plan du site), puis ajoutez les balises `canonical` et `og:url` en vous inspirant d'une page existante (`__SITE_URL__/nom-de-la-page.html`).

## Sécurité : à savoir avant d'ajouter un outil externe

`vercel.json` applique une politique de sécurité de contenu (CSP) qui n'autorise que ce que le site utilise :
ses propres fichiers, Google Fonts et la carte Google Maps. Si vous ajoutez plus tard un outil externe
(mesure d'audience, chat, vidéo, nouvelle police…), il sera bloqué tant que vous n'aurez pas ajouté son adresse
dans la ligne `Content-Security-Policy` de `vercel.json`.

Le petit script placé dans le `<head>` de chaque page est autorisé par son empreinte (`sha256-…`).
Si vous modifiez ce script, l'empreinte doit être recalculée, sinon le navigateur le bloque
(le site reste lisible, mais les animations d'apparition ne se déclenchent plus).

## Tester en local avant de déployer (facultatif)

Il faut Node.js 18 ou plus.

```
# macOS / Linux
SITE_URL=http://localhost:3000 node scripts/build.mjs
npx serve dist

# Windows (PowerShell)
$env:SITE_URL="http://localhost:3000"; node scripts/build.mjs
npx serve dist
```

Sans `SITE_URL` (ou sans Vercel), le build s'arrête volontairement avec un message d'explication.
