import * as cheerio from "cheerio";

import type {
  FrenchWbwFallbackWord,
  QuranApiVerse,
} from "./quran-types.ts";

const QURANO_BASE_URL =
  process.env.QURAN_FRENCH_WBW_BASE_URL?.trim() || "https://qurano.com";
const REVALIDATE_SECONDS = Number.parseInt(
  process.env.QURAN_REVALIDATE_SECONDS ?? "86400",
  10,
);
const DISABLE_FALLBACK =
  process.env.QURAN_DISABLE_FRENCH_WBW_FALLBACK === "true";

const surahSlugCache = new Map<number, Promise<string | null>>();
const surahVerseCache = new Map<
  number,
  Promise<Record<string, FrenchWbwFallbackWord[]>>
>();

const cleanText = (value: string | null | undefined) =>
  value?.replace(/\s+/g, " ").trim() || null;

const buildUrl = (path: string) =>
  new URL(path, `${QURANO_BASE_URL.replace(/\/+$/, "")}/`).toString();

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function fetchHtml(path: string) {
  const response = await fetch(buildUrl(path), {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    throw new Error(`Fallback WBW indisponible (${response.status}).`);
  }

  return response.text();
}

async function getSurahSlug(chapterNumber: number) {
  if (surahSlugCache.has(chapterNumber)) {
    return surahSlugCache.get(chapterNumber)!;
  }

  const promise = (async () => {
    const html = await fetchHtml("/fr/");
    const $ = cheerio.load(html);
    let slug: string | null = null;

    $('a[href^="/fr/"]').each((_, element) => {
      const href = $(element).attr("href") ?? "";
      const match = href.match(/^\/fr\/(\d+)-([^/]+)\/$/);

      if (match && Number.parseInt(match[1], 10) === chapterNumber) {
        slug = `${match[1]}-${match[2]}`;
        return false;
      }

      return undefined;
    });

    return slug;
  })();

  surahSlugCache.set(chapterNumber, promise);
  return promise;
}

async function fetchSurahFallback(chapterNumber: number) {
  if (surahVerseCache.has(chapterNumber)) {
    return surahVerseCache.get(chapterNumber)!;
  }

  const promise = (async () => {
    const surahSlug = await getSurahSlug(chapterNumber);

    if (!surahSlug) {
      return {} as Record<string, FrenchWbwFallbackWord[]>;
    }

    const versesByKey: Record<string, FrenchWbwFallbackWord[]> = {};
    const visitedPaths = new Set<string>();
    let nextPath: string | null = `/fr/${surahSlug}/`;
    const nextPagePattern = new RegExp(`^/fr/${escapeRegex(surahSlug)}/\\d+/$`);

    while (nextPath && !visitedPaths.has(nextPath)) {
      visitedPaths.add(nextPath);

      const html = await fetchHtml(nextPath);
      const $ = cheerio.load(html);

      $(".excerpt").each((_, verseElement) => {
        const verseNumber = Number.parseInt(
          cleanText(
            $(verseElement).find(".widget-center .numbering").first().text(),
          ) ?? "",
          10,
        );

        if (!Number.isInteger(verseNumber)) {
          return;
        }

        const words: FrenchWbwFallbackWord[] = [];

        $(verseElement)
          .find(".quran-container .block")
          .each((_, wordElement) => {
            const arabic = cleanText(
              $(wordElement).find(".word-quran span").text(),
            );

            if (!arabic) {
              return;
            }

            words.push({
              arabic,
              translation: cleanText(
                $(wordElement).find(".word-bottom span").text(),
              ),
              transliteration: cleanText(
                $(wordElement).find(".word-top span").text(),
              ),
              source: "qurano",
            });
          });

        versesByKey[`${chapterNumber}:${verseNumber}`] = words;
      });

      const rawNextHref =
        $("nav.navigation .li-right a[href]").first().attr("href") ??
        $(".navigation .li-right a[href]").first().attr("href") ??
        null;

      if (!rawNextHref) {
        nextPath = null;
        continue;
      }

      const normalizedNextPath = new URL(rawNextHref, buildUrl("/")).pathname;
      nextPath = nextPagePattern.test(normalizedNextPath)
        ? normalizedNextPath
        : null;
    }

    return versesByKey;
  })().catch(() => ({} as Record<string, FrenchWbwFallbackWord[]>));

  surahVerseCache.set(chapterNumber, promise);
  return promise;
}

const hasFrenchWordByWord = (verse: QuranApiVerse) =>
  verse.words.some(
    (word) =>
      word.char_type_name === "word" &&
      word.translation?.language_name?.toLowerCase() === "french" &&
      cleanText(word.translation.text),
  );

export async function getFrenchWordByWordFallback(verses: QuranApiVerse[]) {
  if (DISABLE_FALLBACK) {
    return {} as Record<string, FrenchWbwFallbackWord[]>;
  }

  const versesMissingFrenchWordByWord = verses.filter(
    (verse) => !hasFrenchWordByWord(verse),
  );
  const chapterNumbers = Array.from(
    new Set(
      versesMissingFrenchWordByWord
        .map((verse) => Number.parseInt(verse.verse_key.split(":")[0] ?? "", 10))
        .filter((chapterNumber) => Number.isInteger(chapterNumber)),
    ),
  );

  const surahEntries = await Promise.all(
    chapterNumbers.map(async (chapterNumber) => {
      const verseMap = await fetchSurahFallback(chapterNumber);
      return [chapterNumber, verseMap] as const;
    }),
  );
  const surahMap = new Map(surahEntries);

  return Object.fromEntries(
    versesMissingFrenchWordByWord.map((verse) => {
      const chapterNumber = Number.parseInt(verse.verse_key.split(":")[0] ?? "", 10);
      const surahVerses = surahMap.get(chapterNumber) ?? {};
      return [verse.verse_key, surahVerses[verse.verse_key] ?? []] as const;
    }),
  );
}
