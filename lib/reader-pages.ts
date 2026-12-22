import layout from "../data/madani-1405.json" with { type: "json" };
import type {
  NormalizedLine,
  NormalizedPage,
  QuranNavigationData,
  SurahNavigation,
} from "./quran-types.ts";

// Les deux mots « بعد ما » ont un seul identifiant et une traduction commune
// chez Quran.com, mais deux positions chez QUL. Aucune ligne ne coupe la paire.
const doublePositions = new Set(["2:181:3:word", "8:6:4:word", "13:37:8:word"]);

export function madaniPage(source: NormalizedPage): NormalizedPage {
  const { page } = source;
  const rows = layout.pages[page - 1];
  if (!rows) throw new Error("Page absente du Madani 1405.");

  // Les anciennes lignes suivent une autre édition. Seul l'ordre des versets
  // et des positions est commun, y compris à la jonction de deux sourates.
  const order = new Map(source.verses.map((verse, i) => [verse.verseKey, i]));
  const tokens = source.lines.flatMap((line) => line.words);
  if (tokens.some((word) => !order.has(word.verseKey))) {
    throw new Error(`Verset inattendu sur la page ${page}.`);
  }
  tokens.sort((a, b) =>
    order.get(a.verseKey)! - order.get(b.verseKey)! || a.position - b.position,
  );

  let cursor = 0;
  const lines = rows.map((row, i): NormalizedLine => {
    const lineNumber = i + 1;
    if (typeof row === "string") {
      return row === "b"
        ? { lineNumber, type: "basmallah", words: [] }
        : { lineNumber, type: "surah_name", surahNumber: Number(row.slice(1)), words: [] };
    }

    // Les nombres négatifs indiquent les lignes centrées de l'édition.
    let remaining = Math.abs(row);
    const words = [];
    while (remaining > 0) {
      const token = tokens[cursor++];
      if (!token) throw new Error(`Page ${page} incomplète à la ligne ${lineNumber}.`);
      remaining -= doublePositions.has(token.id) ? 2 : 1;
      // Certains fragments tajweed omettent le signe de prosternation final.
      let tajweedHtml = token.tajweedHtml;
      if (tajweedHtml && token.arabic.includes("۩") && !tajweedHtml.includes("۩")) {
        tajweedHtml += " ۩";
      }
      words.push({ ...token, tajweedHtml, pageNumber: page, lineNumber });
    }
    if (remaining !== 0) throw new Error(`Coupure invalide à la ligne ${page}:${lineNumber}.`);
    return { type: "ayah", lineNumber, centered: row < 0, words };
  });

  if (cursor !== tokens.length) throw new Error(`Découpage incomplet de la page ${page}.`);
  return {
    ...source,
    verses: source.verses.map((verse) => ({ ...verse, pageNumber: page })),
    lines,
  };
}

export function buildNavigationDataFromReaderPages(
  readerPages: NormalizedPage[],
  surahs: SurahNavigation[],
): QuranNavigationData {
  const legacyPages: number[] = [];
  const verseToPage: Record<string, number> = {};

  for (const readerPage of readerPages) {
    // L'ancien lecteur créait une page par sourate sur une même feuille.
    const chapters = new Set(readerPage.verses.map((verse) => verse.verseKey.split(":")[0]));
    chapters.forEach(() => legacyPages.push(readerPage.page));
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
    legacyPages,
    verseToPage,
  };
}
