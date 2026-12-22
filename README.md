# Lecteur Mushaf Mobile

Application Next.js mobile-first qui affiche les 604 pages du Coran dans une expérience de lecture inspirée du mushaf:

- rendu par page mushaf
- lignes fixes Madani 1405 (KFGQPC V1), indépendantes du zoom et du français
- texte arabe en style Uthmani
- aperçu français sous chaque mot ; toucher le mot ouvre sa traduction complète sans déplacer la page
- navigation par swipe et boutons
- accès direct par numéro de page
- accès direct par sourate et verset
- position de lecture et zoom persistants
- mode jour ou nuit via le bouton lune/soleil, mémorisé sur cet appareil
- normalisation côté serveur via `/api/pages/[page]`
- données locales paginées pour éviter les appels réseau pendant la lecture
- index local des sourates et des versets pour la navigation rapide

## Installation

```bash
npm install
```

## Lancer en local

```bash
npm run dev
```

Ensuite, ouvre [http://localhost:3000](http://localhost:3000).

## Variables d’environnement

Copie `.env.example` vers `.env.local` si tu veux personnaliser la configuration.

Variables disponibles:

- `QURAN_API_BASE_URL`: base de l’API Quran.com. Par défaut `https://api.quran.com/api/v4`
- `QURAN_FRENCH_TRANSLATION_ID`: ressource de traduction complète française. Par défaut `31` (Muhammad Hamidullah)
- `QURAN_API_TIMEOUT_MS`: timeout des appels upstream
- `QURAN_API_CLIENT_ID`: optionnel, pour s’aligner avec l’authentification documentée par Quran Foundation
- `QURAN_API_AUTH_TOKEN`: optionnel, pour s’aligner avec l’authentification documentée par Quran Foundation
- `QURAN_REVALIDATE_SECONDS`: durée de revalidation du cache serveur
- `QURAN_FRENCH_WBW_BASE_URL`: base du fournisseur de secours mot-à-mot français
- `QURAN_DISABLE_FRENCH_WBW_FALLBACK`: désactive le fallback mot-à-mot français si mis à `true`
- `QURAN_LOCAL_SOURCE_DATA_DIR`: dossier des pages sources, par défaut `data/mushaf-pages`
- `QURAN_LOCAL_DATA_DIR`: son dossier parent contient l’index `navigation.json`
- `QURAN_ALLOW_REMOTE_FALLBACK`: si `false`, le site lit uniquement les fichiers locaux
- `QURAN_PERSIST_REMOTE_TO_LOCAL`: si `true`, une page récupérée à distance est enregistrée localement
- `NEXT_PUBLIC_READER_MIN_PAGE`: page minimale du MVP
- `NEXT_PUBLIC_READER_MAX_PAGE`: page maximale du lecteur, par défaut `604`

## Architecture

### Lecture

- [`app/page.tsx`](/Users/mehdielyousfi/Documents/projet noam /app/page.tsx): entrée principale, précharge la page 1 côté serveur
- [`components/QuranReader.tsx`](/Users/mehdielyousfi/Documents/projet noam /components/QuranReader.tsx): logique client, swipe, persistance, zoom, gestion des erreurs
- [`components/QuranPage.tsx`](/Users/mehdielyousfi/Documents/projet noam /components/QuranPage.tsx): page papier et rendu mushaf
- [`components/QuranLine.tsx`](/Users/mehdielyousfi/Documents/projet noam /components/QuranLine.tsx): rendu d’une ligne RTL
- [`components/QuranWord.tsx`](/Users/mehdielyousfi/Documents/projet noam /components/QuranWord.tsx): mot arabe + traduction française
- [`components/ReaderToolbar.tsx`](/Users/mehdielyousfi/Documents/projet noam /components/ReaderToolbar.tsx): navigation, accès direct page/sourate/verset, zoom de la feuille et légende tajweed

### Données

- [`app/api/pages/[page]/route.ts`](/Users/mehdielyousfi/Documents/projet noam /app/api/pages/[page]/route.ts): validation, fetch upstream, normalisation, réponse JSON
- [`lib/quran.ts`](/Users/mehdielyousfi/Documents/projet noam /lib/quran.ts): lecture locale, fallback distant optionnel et cache mémoire
- [`lib/quran-upstream.ts`](/Users/mehdielyousfi/Documents/projet noam /lib/quran-upstream.ts): client typé Quran.com et normalisation distante
- [`lib/quran-local.ts`](/Users/mehdielyousfi/Documents/projet noam /lib/quran-local.ts): accès disque aux JSON de pages et à l’index local de navigation
- [`lib/transformPage.ts`](/Users/mehdielyousfi/Documents/projet noam /lib/transformPage.ts): transformation vers le modèle page → lignes → mots
- [`lib/quranoFrenchWbw.ts`](/Users/mehdielyousfi/Documents/projet noam /lib/quranoFrenchWbw.ts): adapter de secours pour le mot-à-mot français
- [`lib/quran-types.ts`](/Users/mehdielyousfi/Documents/projet noam /lib/quran-types.ts): types partagés
- [`scripts/sync-local-quran-data.mts`](/Users/mehdielyousfi/Documents/projet noam /scripts/sync-local-quran-data.mts): régénération des 604 pages locales

## Notes d’implémentation

- La source principale est Quran.com via l’approche `verses/by_page`.
- [Quranic Universal Library de Tarteel, KFGQPC V1](https://qul.tarteel.ai/resources/mushaf-layout/kfgqpc-v1-layout-1405h-print) fournit les bornes du livre Madani 1405, et non le mode texte redimensionnable. Les pages 1 et 2 comptent 8 lignes, les suivantes 15, titres et basmala inclus.
- Les mots et traductions sont lus depuis `data/mushaf-pages`. Les anciens fichiers à 662 pages dans `data/pages` ne sont pas utilisés par le lecteur. La position enregistrée est convertie avec `legacyPages`.
- `lib/reader-pages.ts` remet les mots en ordre par verset et position. Les paires « بعد ما » en 2:181, 8:6 et 13:37 sont chacune une seule entrée française pour deux positions QUL. Aucune de ces paires ne traverse une coupure. La police Unicode UthmanicHafs et le balisage du tajweed restent ceux du projet, et non les images ou glyphes de Tarteel.
- `lib/tajweed.ts` associe les annotations de Quran.com aux huit couleurs du [guide de Tarteel](https://support.tarteel.ai/fr/articles/14936922-comprendre-les-couleurs-du-tajwid-dans-le-moushaf-tarteel). Les nuances suivent les captures Madani en mode nuit, avec un contraste adapté au papier clair. Le tafkhim, absent des données locales, est déduit des lettres et des voyelles en lecture liée. Ce ne sont pas les annotations originales de Tarteel.
- Pour réimporter les données de mise en page : sous Node 22.18+ ou 24+, exécuter `node scripts/import-madani.mts qpc-v1-15-lines.db hizbs.json` avec la base SQLite QUL n°15 et la [liste des hizbs Quran.com](https://api.quran.com/api/v4/hizbs). Le fichier SQLite utilisé provient de [cette copie publique](https://github.com/blueheron786/quranic-universal-library-mushaf-layouts) ; son archive correspond à l’empreinte affichée par QUL (`08dfa14d1099bcd0591925309234fbdc`). La fiche QUL indique une licence non confirmée : vérifier les conditions avant redistribution.
- Dans `data/madani-1405.json`, chaque nombre indique un nombre de positions (négatif pour centrer), `sN` un titre de sourate et `b` une basmala. Seul cet index compact est ajouté, pas la base SQLite.
- La navigation rapide est stockée localement dans `data/navigation.json`.
- Au 6 avril 2026, l’endpoint public `api.quran.com/api/v4` répond encore sans clés dans nos tests. Le client supporte néanmoins `QURAN_API_CLIENT_ID` et `QURAN_API_AUTH_TOKEN`, car la documentation actuelle Quran Foundation mentionne une authentification OAuth2 / `client_credentials`.
- Le mot-à-mot français n’est pas fourni de manière fiable par l’endpoint public testé. L’app utilise donc un adapter de secours isolé. Pour accélérer la génération complète, ce fallback est aspiré sur toutes les pages de chaque sourate Qurano, puis redistribué par verset.

## Régénérer les données locales

Le projet inclut déjà les pages locales prêtes à lire. Si tu veux les régénérer:

```bash
npm run quran:sync-data
```

Variables utiles pour la synchronisation:

- `QURAN_SYNC_MIN_PAGE`
- `QURAN_SYNC_MAX_PAGE`
- `QURAN_SYNC_CONCURRENCY`
- `QURAN_SYNC_FORCE=true`

## Étendre plus loin

- Pré-calculer un index de recherche par sourate, juz ou verset
- Ajouter un cache edge ou CDN devant `/api/pages/[page]`
- Étendre le modèle normalisé avec audio, favoris, signets et mode hors ligne
- Ajouter plus tard une source locale alternative si tu veux supprimer totalement les fallbacks externes

## Vérification

```bash
npm run quran:check
npm run lint
npm run build
```
