import { readdir, unlink } from "node:fs/promises";

import {
  getLocalPagesDirectory,
  getLocalSourcePagesDirectory,
  readLocalSourcePage,
  writeLocalSourcePage,
  writeLocalNavigationData,
  writeLocalNormalizedPage,
  writeLocalPagesManifest,
} from "../lib/quran-local.ts";
import {
  buildNavigationDataFromReaderPages,
  buildReaderPagesFromSourcePages,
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

async function getAvailablePageNumbers(directory: string) {
  let filenames: string[] = [];

  try {
    filenames = await readdir(directory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }

  return filenames
    .map((filename) => filename.match(/^page-(\d+)\.json$/)?.[1] ?? null)
    .filter((value): value is string => value !== null)
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isInteger(value))
    .sort((left, right) => left - right);
}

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

async function buildReaderPages() {
  const availableSourcePages = await getAvailablePageNumbers(
    getLocalSourcePagesDirectory(),
  );
  const sourcePages = [];

  for (const page of availableSourcePages) {
    const normalizedPage = await readLocalSourcePage(page);

    if (!normalizedPage) {
      continue;
    }

    sourcePages.push(normalizedPage);
  }

  return buildReaderPagesFromSourcePages(sourcePages);
}

async function clearGeneratedReaderPages() {
  const filenames = await getAvailablePageNumbers(getLocalPagesDirectory());

  await Promise.all(
    filenames.map((page) => unlink(`${getLocalPagesDirectory()}/page-${page.toString().padStart(3, "0")}.json`)),
  );
}

async function writeReaderPages() {
  const surahs = await fetchSurahNavigation();
  const readerPages = await buildReaderPages();

  if (!readerPages.length) {
    throw new Error(
      "Aucune page lecteur n’a pu être générée à partir des données mushaf locales.",
    );
  }

  await clearGeneratedReaderPages();

  for (const readerPage of readerPages) {
    await writeLocalNormalizedPage(readerPage.page, readerPage);
  }

  const navigationData = buildNavigationDataFromReaderPages(readerPages, surahs);

  await writeLocalNavigationData(navigationData);
  await writeLocalPagesManifest({
    minPage: readerPages[0]?.page ?? 1,
    maxPage: readerPages.at(-1)?.page ?? 1,
    totalPages: readerPages.length,
  });

  return {
    readerPagesCount: readerPages.length,
    sourcePagesCount: await getAvailablePageNumbers(getLocalSourcePagesDirectory()),
  };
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
  const { readerPagesCount, sourcePagesCount } = await writeReaderPages();

  console.log(
    `Synchronisation terminée. ${sourcePagesCount.length} pages mushaf sources et ${readerPagesCount} pages lecteur prêtes.`,
  );
}

run().catch((error) => {
  console.error("Echec de la synchronisation locale du Coran.");
  console.error(error);
  process.exitCode = 1;
});
