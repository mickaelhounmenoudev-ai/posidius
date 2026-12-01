// Posidius Production — étape de construction pour Vercel.
// Aucune dépendance. Elle :
//   1. copie le dossier site/ vers dist/ (seul dist/ est publié) ;
//   2. remplace __SITE_URL__ par l'adresse réelle du site (balises canoniques, aperçu de partage) ;
//   3. génère sitemap.xml et robots.txt avec cette adresse.
//
// L'adresse vient de, dans cet ordre :
//   - SITE_URL                        (à définir dans Vercel pour forcer une adresse précise)
//   - VERCEL_PROJECT_PRODUCTION_URL   (fournie automatiquement par Vercel : domaine personnalisé
//                                      s'il existe, sinon le domaine *.vercel.app)

import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const SRC = 'site';
const OUT = 'dist';
const TOKEN = '__SITE_URL__';
// Pages qui ne doivent pas apparaître dans le plan du site.
const EXCLUDED_FROM_SITEMAP = new Set(['404.html']);

function resolveSiteUrl() {
  let raw = (process.env.SITE_URL || '').trim();
  if (!raw && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    raw = process.env.VERCEL_PROJECT_PRODUCTION_URL.trim();
  }
  if (!raw) {
    console.error(
      '\n[build] Adresse du site introuvable.\n' +
      '        Dans Vercel : Settings > Environment Variables, ajoutez SITE_URL\n' +
      '        (ex. https://www.votre-domaine.com), puis relancez le déploiement.\n' +
      '        En local : SITE_URL=http://localhost:3000 node scripts/build.mjs\n'
    );
    process.exit(1);
  }
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
  return raw.replace(/\/+$/, '');
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const siteUrl = resolveSiteUrl();

if (!existsSync(SRC)) {
  console.error(`[build] Dossier "${SRC}" introuvable. Lancez la commande depuis la racine du projet.`);
  process.exit(1);
}

rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true });

let replaced = 0;
for (const file of walk(OUT).filter((f) => extname(f) === '.html')) {
  const before = readFileSync(file, 'utf8');
  const after = before.split(TOKEN).join(siteUrl);
  if (after !== before) {
    writeFileSync(file, after);
    replaced++;
  }
}

// Plan du site : toutes les pages HTML à la racine, sauf la 404. L'accueil est publié à la racine.
const pages = readdirSync(OUT)
  .filter((f) => f.endsWith('.html') && !EXCLUDED_FROM_SITEMAP.has(f))
  .sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));

const urls = pages
  .map((f) => `  <url>\n    <loc>${siteUrl}/${f === 'index.html' ? '' : f}</loc>\n  </url>`)
  .join('\n');

writeFileSync(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

// Contrôle final : aucune balise de remplacement ne doit rester.
const leftovers = walk(OUT).filter((f) => ['.html', '.xml', '.txt'].includes(extname(f)) && readFileSync(f, 'utf8').includes(TOKEN));
if (leftovers.length) {
  console.error('[build] Balise ' + TOKEN + ' encore présente dans : ' + leftovers.join(', '));
  process.exit(1);
}

console.log(`[build] OK — adresse : ${siteUrl}`);
console.log(`[build] ${replaced} page(s) mise(s) à jour, ${pages.length} page(s) dans sitemap.xml, robots.txt écrit.`);
