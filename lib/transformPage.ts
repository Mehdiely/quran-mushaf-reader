import * as cheerio from "cheerio";

import type {
  FrenchWbwFallbackWord,
  NormalizedLine,
  NormalizedPage,
  NormalizedWord,
  QuranApiPageResponse,
  QuranApiVerse,
  VerseTranslation,
} from "./quran-types.ts";

type TransformOptions = {
  frenchFallbackByVerse: Record<string, FrenchWbwFallbackWord[]>;
  translationResourceId: number;
};

const cleanText = (value: string | null | undefined) =>
  value?.replace(/\s+/g, " ").trim() || null;

const sanitizeTajweedHtml = (value: string | null | undefined) => {
  if (!value) {
    return null;
  }

  const sanitized = value
    .replace(
      /<(?:rule|tajweed)\s+class=(["']?)([\w:-]+)\1>/g,
      '<span class="tajweed-rule tajweed-$2">',
    )
    .replace(/<\/(?:rule|tajweed)>/g, "</span>")
    .replace(/<span\s+class=(["']?)end\1>(.*?)<\/span>/g, "$2")
    .replace(/<(?!\/?span\b)[^>]+>/g, "");

  return sanitized.includes("tajweed-rule") ? sanitized : null;
};

const cleanTranslationHtml = (value: string | null | undefined) => {
  if (!value) {
    return null;
  }

  const $ = cheerio.load(`<div>${value}</div>`);
  return cleanText($.text());
};

const normalizeArabicForComparison = (value: string | null | undefined) =>
  (value ?? "")
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[^\p{Script=Arabic}\p{Number}]/gu, "")
    .trim();

const buildVerseTranslations = (verses: QuranApiVerse[]): VerseTranslation[] =>
  verses.map((verse) => ({
    verseKey: verse.verse_key,
    fullTranslation: cleanTranslationHtml(verse.translations?.[0]?.text),
    arabic: cleanText(verse.text_uthmani) ?? "",
    pageNumber: verse.page_number,
    verseNumber: verse.verse_number,
  }));

const resolveFallbackWord = (
  apiWordArabic: string | null | undefined,
  fallbackWords: FrenchWbwFallbackWord[],
  fallbackIndex: number,
) => {
  const directCandidate = fallbackWords[fallbackIndex];

  if (!directCandidate) {
    return { word: null, nextIndex: fallbackIndex };
  }

  const expectedArabic = normalizeArabicForComparison(apiWordArabic);
  const directArabic = normalizeArabicForComparison(directCandidate.arabic);

  if (!expectedArabic || expectedArabic === directArabic) {
    return { word: directCandidate, nextIndex: fallbackIndex + 1 };
  }

  const matchedIndex = fallbackWords.findIndex(
    (candidate, index) =>
      index >= fallbackIndex &&
      normalizeArabicForComparison(candidate.arabic) === expectedArabic,
  );

  if (matchedIndex === -1) {
    return { word: directCandidate, nextIndex: fallbackIndex + 1 };
  }

  return {
    word: fallbackWords[matchedIndex],
    nextIndex: matchedIndex + 1,
  };
};

function buildNormalizedWords(
  verses: QuranApiVerse[],
  frenchFallbackByVerse: Record<string, FrenchWbwFallbackWord[]>,
) {
  const normalizedWords: NormalizedWord[] = [];

  for (const verse of verses) {
    const fallbackWords = frenchFallbackByVerse[verse.verse_key] ?? [];
    let fallbackIndex = 0;

    for (const word of verse.words) {
      const charType = word.char_type_name ?? "word";
      const isMainWord = charType === "word";
      const upstreamLanguage = word.translation?.language_name?.toLowerCase();
      const upstreamText = cleanText(word.translation?.text);

      let translation = upstreamLanguage === "french" ? upstreamText : null;
      let translationSource: NormalizedWord["translationSource"] =
        upstreamLanguage === "french" && upstreamText ? "quran.com" : null;
      let transliteration = cleanText(word.transliteration?.text);

      if (isMainWord && !translation) {
        const resolvedFallback = resolveFallbackWord(
          word.text_qpc_hafs,
          fallbackWords,
          fallbackIndex,
        );

        fallbackIndex = resolvedFallback.nextIndex;

        if (resolvedFallback.word) {
          translation = cleanText(resolvedFallback.word.translation);
          transliteration =
            transliteration ?? cleanText(resolvedFallback.word.transliteration);
          translationSource = translation ? resolvedFallback.word.source : null;
        }
      }

      normalizedWords.push({
        id: `${word.verse_key}:${word.position}:${charType}`,
        arabic:
          cleanText(word.text_uthmani ?? word.text_qpc_hafs ?? word.text) ?? "",
        tajweedHtml: sanitizeTajweedHtml(word.text_uthmani_tajweed),
        translation,
        verseKey: word.verse_key,
        position: word.position,
        pageNumber: Number.isFinite(word.page_number) ? word.page_number : 1,
        lineNumber:
          Number.isFinite(word.line_number) && word.line_number > 0
            ? word.line_number
            : 1,
        codeV2: cleanText(word.code_v2),
        charType,
        transliteration,
        translationSource,
      });
    }
  }

  return normalizedWords;
}

function groupLines(page: number, words: NormalizedWord[]) {
  const lineMap = new Map<number, NormalizedWord[]>();

  for (const word of words) {
    const lineWords = lineMap.get(word.lineNumber) ?? [];
    lineWords.push(word);
    lineMap.set(word.lineNumber, lineWords);
  }

  const maxLineNumber = words.reduce(
    (maximum, word) => Math.max(maximum, word.lineNumber),
    1,
  );
  const lines: NormalizedLine[] = [];

  for (let lineNumber = 1; lineNumber <= maxLineNumber; lineNumber += 1) {
    lines.push({
      lineNumber,
      words: lineMap.get(lineNumber) ?? [],
    });
  }

  return {
    page,
    lines,
  };
}

export function transformPageResponse(
  page: number,
  response: QuranApiPageResponse,
  options: TransformOptions,
): NormalizedPage {
  const normalizedWords = buildNormalizedWords(
    response.verses,
    options.frenchFallbackByVerse,
  );
  const grouped = groupLines(page, normalizedWords);
  const verses = buildVerseTranslations(response.verses);
  const totalWordCount = normalizedWords.filter(
    (word) => word.charType === "word",
  ).length;
  const translatedWordCount = normalizedWords.filter(
    (word) => word.charType === "word" && Boolean(word.translation),
  ).length;

  return {
    page: grouped.page,
    lines: grouped.lines,
    verses,
    meta: {
      totalWordCount,
      translatedWordCount,
      frenchWordCoverage:
        totalWordCount === 0 ? 0 : translatedWordCount / totalWordCount,
      usedFallbackWordByWord: Object.keys(options.frenchFallbackByVerse).some(
        (verseKey) => (options.frenchFallbackByVerse[verseKey] ?? []).length > 0,
      ),
      translationResourceId: options.translationResourceId,
    },
  };
}
