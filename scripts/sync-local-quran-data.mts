import {
  readLocalNavigationData,
  readLocalSourcePage,
  writeLocalSourcePage,
  writeLocalNavigationData,
} from "../lib/quran-local.ts";
import {
  buildNavigationDataFromReaderPages,
  madaniPage,
} from "../lib/reader-pages.ts";
import {
  buildNormalizedPageFromUpstream,
  fetchSurahNavigation,
} from "../lib/quran-upstream.ts";

const parseNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const minPage = parseNumber(process.env.QURAN_SYNC_MIN_PAGE, 1);
const maxPage = parseNumber(process.env.QURAN_SYNC_MAX_PAGE, 604);
const concurrency = Math.max(
  1,
  parseNumber(process.env.QURAN_SYNC_CONCURRENCY, 4),
);
const forceRefresh = process.env.QURAN_SYNC_FORCE === "true";

const pages = Array.from(
  { length: maxPage - minPage + 1 },
  (_, index) => minPage + index,
);

let completedCount = 0;

async function processPage(page: number) {
  if (!forceRefresh) {
    const existingPage = await readLocalSourcePage(page);

    if (existingPage) {
      completedCount += 1;
      console.log(
        `[${completedCount}/${pages.length}] page ${page} déjà présente, sautée.`,
      );
      return;
    }
  }

  const normalizedPage = await buildNormalizedPageFromUpstream(page);
  await writeLocalSourcePage(page, normalizedPage);
  completedCount += 1;

  console.log(`[${completedCount}/${pages.length}] page ${page} synchronisée.`);
}

async function writeReaderIndex() {
  const local = await readLocalNavigationData();
  const surahs = !forceRefresh && local ? local.surahs : await fetchSurahNavigation();
  const readerPages = [];
  for (let page = 1; page <= 604; page++) {
    const source = await readLocalSourcePage(page);
    if (!source || source.page !== page) throw new Error(`Page ${page} absente ou incorrecte.`);
    readerPages.push(madaniPage(source));
  }
  const navigationData = buildNavigationDataFromReaderPages(readerPages, surahs);
  if (Object.keys(navigationData.verseToPage).length !== 6236) {
    throw new Error("Index incomplet, enregistrement annulé.");
  }
  await writeLocalNavigationData(navigationData);
}

async function run() {
  console.log(
    `Synchronisation locale des pages ${minPage} à ${maxPage} avec une concurrence de ${concurrency}.`,
  );

  const pendingPages = [...pages];

  const workers = Array.from({ length: concurrency }, async () => {
    while (pendingPages.length > 0) {
      const page = pendingPages.shift();

      if (typeof page !== "number") {
        return;
      }

      await processPage(page);
    }
  });

  await Promise.all(workers);
  await writeReaderIndex();
  console.log("Synchronisation terminée : 604 pages Madani prêtes.");
}

run().catch((error) => {
  console.error("Echec de la synchronisation locale du Coran.");
  console.error(error);
  process.exitCode = 1;
});
