import type {
  NormalizedLine,
  NormalizedPage,
  NormalizedWord,
  QuranNavigationData,
  SurahNavigation,
  VerseTranslation,
} from "./quran-types.ts";

const getSurahIdFromVerseKey = (verseKey: string) =>
  Number.parseInt(verseKey.split(":")[0] ?? "", 10);

const cloneVerse = (verse: VerseTranslation): VerseTranslation => ({
  ...verse,
});

const cloneWord = (
  word: NormalizedWord,
  nextLineNumber: number,
): NormalizedWord => ({
  ...word,
  lineNumber: nextLineNumber,
});

const buildLinesForSegment = (
  sourcePage: NormalizedPage,
  verseKeys: Set<string>,
): NormalizedLine[] => {
  const lines: NormalizedLine[] = [];

  for (const sourceLine of sourcePage.lines) {
    const words = sourceLine.words
      .filter((word) => verseKeys.has(word.verseKey))
      .map((word) => cloneWord(word, lines.length + 1));

    if (!words.length) {
      continue;
    }

    lines.push({
      lineNumber: lines.length + 1,
      words,
    });
  }

  return lines;
};

const buildPageMeta = (
  words: NormalizedWord[],
  translationResourceId: number,
) => {
  const totalWordCount = words.filter((word) => word.charType === "word").length;
  const translatedWordCount = words.filter(
    (word) => word.charType === "word" && Boolean(word.translation),
  ).length;

  return {
    totalWordCount,
    translatedWordCount,
    frenchWordCoverage:
      totalWordCount === 0 ? 0 : translatedWordCount / totalWordCount,
    usedFallbackWordByWord: words.some(
      (word) => word.charType === "word" && word.translationSource === "qurano",
    ),
    translationResourceId,
  };
};

const splitSourcePageBySurah = (sourcePage: NormalizedPage) => {
  const segments: VerseTranslation[][] = [];
  let currentSegment: VerseTranslation[] = [];
  let currentSurahId: number | null = null;

  for (const verse of sourcePage.verses) {
    const surahId = getSurahIdFromVerseKey(verse.verseKey);

    if (currentSurahId === null || surahId === currentSurahId) {
      currentSegment.push(cloneVerse(verse));
      currentSurahId = surahId;
      continue;
    }

    if (currentSegment.length) {
      segments.push(currentSegment);
    }

    currentSegment = [cloneVerse(verse)];
    currentSurahId = surahId;
  }

  if (currentSegment.length) {
    segments.push(currentSegment);
  }

  return segments;
};

export function buildReaderPagesFromSourcePages(sourcePages: NormalizedPage[]) {
  const sortedPages = [...sourcePages].sort((left, right) => left.page - right.page);
  const readerPages: NormalizedPage[] = [];

  for (const sourcePage of sortedPages) {
    const segments = splitSourcePageBySurah(sourcePage);

    for (const segment of segments) {
      const verseKeys = new Set(segment.map((verse) => verse.verseKey));
      const lines = buildLinesForSegment(sourcePage, verseKeys);
      const words = lines.flatMap((line) => line.words);

      if (!lines.length || !segment.length) {
        continue;
      }

      readerPages.push({
        page: readerPages.length + 1,
        lines,
        verses: segment,
        meta: buildPageMeta(
          words,
          sourcePage.meta.translationResourceId,
        ),
      });
    }
  }

  return readerPages;
}

export function buildNavigationDataFromReaderPages(
  readerPages: NormalizedPage[],
  surahs: SurahNavigation[],
): QuranNavigationData {
  const verseToPage: Record<string, number> = {};

  for (const readerPage of readerPages) {
    for (const verse of readerPage.verses) {
      if (!verseToPage[verse.verseKey]) {
        verseToPage[verse.verseKey] = readerPage.page;
      }
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    totalPages: readerPages.length,
    surahs: surahs.map((surah) => ({
      ...surah,
      startPage: verseToPage[`${surah.id}:1`] ?? surah.startPage,
      endPage:
        verseToPage[`${surah.id}:${surah.versesCount}`] ?? surah.endPage,
    })),
    verseToPage,
  };
}
