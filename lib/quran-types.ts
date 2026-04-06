export type QuranApiWordTranslation = {
  text: string | null;
  language_name?: string | null;
};

export type QuranApiWord = {
  id: number;
  position: number;
  verse_key: string;
  page_number: number;
  line_number: number;
  char_type_name?: string | null;
  code_v2?: string | null;
  text_uthmani?: string | null;
  text_uthmani_tajweed?: string | null;
  text_qpc_hafs?: string | null;
  text?: string | null;
  translation?: QuranApiWordTranslation | null;
  transliteration?: QuranApiWordTranslation | null;
};

export type QuranApiVerseTranslation = {
  id?: number | null;
  resource_id?: number | null;
  resource_name?: string | null;
  language_name?: string | null;
  verse_key?: string | null;
  text: string | null;
};

export type QuranApiVerse = {
  id: number;
  verse_number: number;
  verse_key: string;
  page_number: number;
  text_uthmani?: string | null;
  text_uthmani_tajweed?: string | null;
  words: QuranApiWord[];
  translations?: QuranApiVerseTranslation[];
};

export type QuranApiPageResponse = {
  verses: QuranApiVerse[];
};

export type QuranApiChapter = {
  id: number;
  name_simple: string;
  name_complex?: string | null;
  name_arabic: string;
  verses_count: number;
  pages: [number, number];
  translated_name?: {
    language_name?: string | null;
    name?: string | null;
  } | null;
};

export type QuranApiChaptersResponse = {
  chapters: QuranApiChapter[];
};

export type WordTranslationSource = "quran.com" | "qurano" | null;

export type NormalizedWord = {
  id: string;
  arabic: string;
  tajweedHtml: string | null;
  translation: string | null;
  verseKey: string;
  position: number;
  pageNumber: number;
  lineNumber: number;
  codeV2: string | null;
  charType: string;
  transliteration: string | null;
  translationSource: WordTranslationSource;
};

export type NormalizedLine = {
  lineNumber: number;
  words: NormalizedWord[];
};

export type VerseTranslation = {
  verseKey: string;
  fullTranslation: string | null;
  arabic: string;
  pageNumber: number;
  verseNumber: number;
};

export type NormalizedPageMeta = {
  totalWordCount: number;
  translatedWordCount: number;
  frenchWordCoverage: number;
  usedFallbackWordByWord: boolean;
  translationResourceId: number;
};

export type NormalizedPage = {
  page: number;
  lines: NormalizedLine[];
  verses: VerseTranslation[];
  meta: NormalizedPageMeta;
};

export type SurahNavigation = {
  id: number;
  nameSimple: string;
  nameArabic: string;
  translatedName: string | null;
  versesCount: number;
  startPage: number;
  endPage: number;
};

export type QuranNavigationData = {
  generatedAt: string;
  totalPages: number;
  surahs: SurahNavigation[];
  verseToPage: Record<string, number>;
};

export type ReaderZoomPreset = {
  index: number;
  label: string;
  arabicFontSize: string;
  translationFontSize: string;
  verseTranslationSize: string;
  lineGap: string;
  wordGap: string;
  pagePadding: string;
  lineMinHeight: string;
  translationMinHeight: string;
};

export type ReaderDisplayMode = "guided" | "classic";

export type FrenchWbwFallbackWord = {
  arabic: string;
  translation: string | null;
  transliteration: string | null;
  source: "qurano";
};
