# Mise en ligne : GitHub puis Vercel

Durée : environ 20 minutes la première fois. Vous avez besoin d'un compte GitHub et d'un compte Vercel
(Vercel se connecte directement avec le compte GitHub).

## Étape 1. Préparer le dossier

Extrayez l'archive dans un dossier de votre ordinateur. Vous devez voir **directement** à l'intérieur :
`site`, `scripts`, `vercel.json`, `package.json`, `README.md`… Si vous voyez d'abord un seul dossier qui
contient tout, c'est celui-là qu'il faut ouvrir : le dépôt GitHub doit avoir `site` et `vercel.json` à sa racine.

## Étape 2. Envoyer le dossier sur GitHub

Choisissez **une** des trois méthodes.

### Méthode A : GitHub Desktop (la plus simple)

1. Installez GitHub Desktop (desktop.github.com) et connectez-vous.
2. **File → Add local repository**, choisissez le dossier. Si GitHub Desktop indique que ce n'est pas encore un dépôt, cliquez sur le lien **create a repository**, puis **Create repository**.
3. Dans l'onglet **Changes**, écrivez un message (« Site Posidius Production ») et cliquez sur **Commit to main**.
4. Cliquez sur **Publish repository**. Gardez le nom proposé (ou `posidius-production`). Cochez **Keep this code private** si vous voulez un dépôt privé (possible avec Vercel sur un compte personnel).

### Méthode B : ligne de commande

Créez d'abord un dépôt **vide** sur github.com (**New repository**, sans README ni .gitignore), puis, dans le dossier :

```
git init
git add .
git commit -m "Site Posidius Production"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/posidius-production.git
git push -u origin main
```

Si Git demande qui vous êtes : `git config --global user.name "Votre nom"` et
`git config --global user.email "votre-adresse"` (GitHub propose une adresse « noreply » dans Settings → Emails
si vous ne voulez pas exposer la vôtre).

### Méthode C : envoi depuis le navigateur (sans installer rien)

1. Sur github.com : **New repository**, donnez un nom, **Create repository**.
2. Sur la page du dépôt vide, cliquez sur **uploading an existing file**.
3. Glissez **tout le contenu** du dossier (les dossiers `site` et `scripts` et les fichiers à côté), pas le dossier parent.
4. Cliquez sur **Commit changes**.

Sur Mac, les fichiers qui commencent par un point (`.gitignore`, `.gitattributes`) sont masqués : affichez-les avec
Cmd + Maj + point. S'ils sont oubliés, ce n'est pas bloquant.

## Étape 3. Déployer sur Vercel

1. Allez sur vercel.com, **Sign Up → Continue with GitHub**.
2. **Add New… → Project**. Si votre dépôt n'apparaît pas, cliquez sur **Adjust GitHub App Permissions** et autorisez-le.
3. Cliquez sur **Import** à côté du dépôt.
4. Sur l'écran de configuration, **ne changez rien** (Framework Preset « Other », Root Directory `./`) : tout est lu dans `vercel.json`. Cliquez sur **Deploy**.
5. Après une à deux minutes, cliquez sur l'aperçu ou sur **Visit** : votre site est en ligne sur une adresse en `.vercel.app`.

## Étape 4. Vérifier

- [ ] Les 8 pages s'ouvrent, les images s'affichent.
- [ ] Une adresse inexistante (ex. `/test`) affiche « Page introuvable ».
- [ ] Le bouton « Demander un devis » de l'en-tête mène à la page Contact ; les autres boutons ouvrent WhatsApp.
- [ ] Le formulaire ouvre WhatsApp avec le message prérempli (à tester sur téléphone).
- [ ] La carte de la page Contact s'affiche.
- [ ] `votre-adresse/sitemap.xml` et `votre-adresse/robots.txt` répondent.

## Étape 5. Brancher votre nom de domaine (quand vous l'aurez)

1. Vercel : votre projet → **Settings → Domains → Add**, saisissez le domaine.
2. Chez votre registraire de domaine, créez les enregistrements DNS exactement tels que Vercel les affiche.
3. Quand le domaine est validé, faites **Deployments → … → Redeploy** : l'adresse du site dans les balises `canonical`,
   l'aperçu de partage et le plan du site passe alors sur votre domaine.
   Si ce n'est pas le cas, ajoutez la variable `SITE_URL` (Settings → Environment Variables), par exemple
   `https://www.votre-domaine.com`, puis redéployez.
4. Facultatif : dans Google Search Console, ajoutez le site et envoyez `votre-adresse/sitemap.xml`.

## Ensuite : modifier le site

Chaque envoi sur la branche `main` redéploie le site automatiquement.

- **Depuis GitHub, sans rien installer** : ouvrez le fichier dans `site/`, cliquez sur le crayon, modifiez, **Commit changes**.
- **Remplacer une image** : dans `site/assets/img/…`, **Add file → Upload files** avec le même nom de fichier.
- Les autres branches et les propositions de modification (pull requests) reçoivent une adresse d'aperçu à part : pratique pour tester avant de publier.
- Une erreur ? Vercel : **Deployments**, ouvrez un ancien déploiement qui fonctionnait, **… → Promote to Production**.

## Si quelque chose ne va pas

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Le build échoue avec « Adresse du site introuvable » | Vercel n'a pas fourni l'adresse | Settings → Environment Variables : `SITE_URL` = `https://votre-adresse`, puis Redeploy |
| Toutes les pages donnent une erreur 404 | Le dépôt contient un dossier parent : `site` n'est pas à la racine | Re-envoyez le contenu du bon dossier, ou Settings → General → **Root Directory** = le dossier parent |
| Une image remplacée n'a pas changé | Cache du navigateur (7 jours) | Actualisation forcée (Ctrl + F5) ; les autres visiteurs verront la nouvelle version après le délai |
| Un nouvel outil (statistiques, chat…) ne se charge pas | Politique de sécurité (CSP) | Ajouter son adresse dans `Content-Security-Policy` de `vercel.json` |
| Dépôt d'organisation GitHub refusé | Le plan gratuit de Vercel est réservé aux comptes personnels | Utiliser un dépôt de votre compte personnel, ou un plan Vercel adapté |
