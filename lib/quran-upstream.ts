import { transformPageResponse } from "./transformPage.ts";
import { getFrenchWordByWordFallback } from "./quranoFrenchWbw.ts";
import type {
  NormalizedPage,
  QuranApiChaptersResponse,
  QuranApiPageResponse,
  SurahNavigation,
} from "./quran-types.ts";
import { READER_MAX_PAGE, READER_MIN_PAGE } from "./reader-config.ts";

const QURAN_API_BASE_URL =
  process.env.QURAN_API_BASE_URL?.trim() || "https://api.quran.com/api/v4";
const QURAN_API_CLIENT_ID = process.env.QURAN_API_CLIENT_ID?.trim();
const QURAN_API_AUTH_TOKEN = process.env.QURAN_API_AUTH_TOKEN?.trim();
const QURAN_API_TIMEOUT_MS = Number.parseInt(
  process.env.QURAN_API_TIMEOUT_MS ?? "10000",
  10,
);
const QURAN_REVALIDATE_SECONDS = Number.parseInt(
  process.env.QURAN_REVALIDATE_SECONDS ?? "86400",
  10,
);
export const QURAN_FRENCH_TRANSLATION_ID = Number.parseInt(
  process.env.QURAN_FRENCH_TRANSLATION_ID ?? "31",
  10,
);

export const buildApiUrl = (page: number) => {
  const url = new URL(
    `verses/by_page/${page}`,
    `${QURAN_API_BASE_URL.replace(/\/+$/, "")}/`,
  );

  url.searchParams.set("language", "fr");
  url.searchParams.set("words", "true");
  url.searchParams.set("mushaf", "1");
  url.searchParams.set("per_page", "100");
  url.searchParams.set(
    "word_fields",
    "code_v2,text_uthmani,text_uthmani_tajweed,text_qpc_hafs,page_number,line_number,position,verse_key",
  );
  url.searchParams.set(
    "fields",
    "text_uthmani,text_uthmani_tajweed,page_number",
  );
  url.searchParams.set(
    "translation_fields",
    "resource_name,language_name,verse_key",
  );
  url.searchParams.set(
    "translations",
    QURAN_FRENCH_TRANSLATION_ID.toString(),
  );

  return url.toString();
};

const buildChaptersUrl = () => {
  const url = new URL(
    "chapters",
    `${QURAN_API_BASE_URL.replace(/\/+$/, "")}/`,
  );

  url.searchParams.set("language", "fr");
  return url.toString();
};

export function assertValidPage(page: number) {
  if (
    !Number.isInteger(page) ||
    page < READER_MIN_PAGE ||
    page > READER_MAX_PAGE
  ) {
    throw new Error(
      `La page doit être comprise entre ${READER_MIN_PAGE} et ${READER_MAX_PAGE}.`,
    );
  }
}

export async function fetchQuranPage(page: number): Promise<QuranApiPageResponse> {
  const headers = new Headers();

  // La documentation Quran Foundation actuelle documente une auth OAuth2,
  // mais l'endpoint public testé continue de répondre sans clé.
  if (QURAN_API_CLIENT_ID) {
    headers.set("x-client-id", QURAN_API_CLIENT_ID);
  }

  if (QURAN_API_AUTH_TOKEN) {
    headers.set("x-auth-token", QURAN_API_AUTH_TOKEN);
  }

  const response = await fetch(buildApiUrl(page), {
    headers,
    next: { revalidate: QURAN_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(QURAN_API_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(
      `L’API Quran.com a répondu avec le statut ${response.status}.`,
    );
  }

  const payload = (await response.json()) as QuranApiPageResponse;

  if (!payload.verses?.length) {
    throw new Error("Aucun verset n’a été retourné pour cette page.");
  }

  return payload;
}

export async function fetchSurahNavigation() {
  const headers = new Headers();

  if (QURAN_API_CLIENT_ID) {
    headers.set("x-client-id", QURAN_API_CLIENT_ID);
  }

  if (QURAN_API_AUTH_TOKEN) {
    headers.set("x-auth-token", QURAN_API_AUTH_TOKEN);
  }

  const response = await fetch(buildChaptersUrl(), {
    headers,
    next: { revalidate: QURAN_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(QURAN_API_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(
      `L’API Quran.com a répondu avec le statut ${response.status} pour les sourates.`,
    );
  }

  const payload = (await response.json()) as QuranApiChaptersResponse;

  return payload.chapters.map(
    (chapter): SurahNavigation => ({
      id: chapter.id,
      nameSimple: chapter.name_simple,
      nameArabic: chapter.name_arabic,
      translatedName: chapter.translated_name?.name?.trim() || null,
      versesCount: chapter.verses_count,
      startPage: chapter.pages[0],
      endPage: chapter.pages[1],
    }),
  );
}

export async function buildNormalizedPageFromUpstream(page: number) {
  assertValidPage(page);

  const upstreamPage = await fetchQuranPage(page);

  // Sur l'endpoint public v4 testé, `language=fr` ne fournit pas de mot-à-mot
  // français fiable. Le fallback reste isolé ici pour pouvoir être remplacé plus tard.
  const frenchFallbackByVerse =
    await getFrenchWordByWordFallback(upstreamPage.verses);

  return transformPageResponse(page, upstreamPage, {
    frenchFallbackByVerse,
    translationResourceId: QURAN_FRENCH_TRANSLATION_ID,
  }) as NormalizedPage;
}
