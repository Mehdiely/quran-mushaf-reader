import "server-only";

import {
  readLocalNormalizedPage,
  readLocalPagesManifest,
  writeLocalNormalizedPage,
} from "./quran-local";
import { assertValidPage, buildNormalizedPageFromUpstream } from "./quran-upstream";
import type { NormalizedPage } from "./quran-types";
import { READER_MIN_PAGE } from "./reader-config";

const normalizedPageCache = new Map<number, Promise<NormalizedPage>>();
const ALLOW_REMOTE_FALLBACK = process.env.QURAN_ALLOW_REMOTE_FALLBACK !== "false";
const PERSIST_REMOTE_TO_LOCAL =
  process.env.QURAN_PERSIST_REMOTE_TO_LOCAL !== "false";

async function buildNormalizedPage(page: number) {
  if (!Number.isInteger(page) || page < READER_MIN_PAGE) {
    throw new Error(`La page doit être comprise entre ${READER_MIN_PAGE} et un maximum valide.`);
  }

  const localPage = await readLocalNormalizedPage(page);

  if (localPage) {
    return localPage;
  }

  const manifest = await readLocalPagesManifest();

  if (manifest) {
    if (page > manifest.maxPage) {
      throw new Error(
        `La page doit être comprise entre ${READER_MIN_PAGE} et ${manifest.maxPage}.`,
      );
    }

    throw new Error("Cette page n’est pas disponible dans les données locales du site.");
  }

  if (!ALLOW_REMOTE_FALLBACK) {
    throw new Error(
      "Cette page n’est pas disponible dans les données locales du site.",
    );
  }

  assertValidPage(page);
  const upstreamPage = await buildNormalizedPageFromUpstream(page);

  if (PERSIST_REMOTE_TO_LOCAL) {
    try {
      await writeLocalNormalizedPage(page, upstreamPage);
    } catch {
      // L’écriture locale est un confort de cache, pas une condition de succès.
    }
  }

  return upstreamPage;
}

export async function getNormalizedPage(page: number) {
  const cached = normalizedPageCache.get(page);

  if (cached) {
    return cached;
  }

  const promise = buildNormalizedPage(page).catch((error) => {
    normalizedPageCache.delete(page);
    throw error;
  });

  normalizedPageCache.set(page, promise);
  return promise;
}
