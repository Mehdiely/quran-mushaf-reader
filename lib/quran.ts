import "server-only";

import { readLocalSourcePage, writeLocalSourcePage } from "./quran-local";
import { madaniPage } from "./reader-pages";
import { assertValidPage, buildNormalizedPageFromUpstream } from "./quran-upstream";
import type { NormalizedPage } from "./quran-types";

const normalizedPageCache = new Map<number, Promise<NormalizedPage>>();
const ALLOW_REMOTE_FALLBACK = process.env.QURAN_ALLOW_REMOTE_FALLBACK !== "false";
const PERSIST_REMOTE_TO_LOCAL =
  process.env.QURAN_PERSIST_REMOTE_TO_LOCAL !== "false";

async function buildNormalizedPage(page: number) {
  assertValidPage(page);
  const localPage = await readLocalSourcePage(page);
  if (localPage) return madaniPage(localPage);

  if (!ALLOW_REMOTE_FALLBACK) {
    throw new Error(
      "Cette page n’est pas disponible dans les données locales du site.",
    );
  }

  const upstreamPage = await buildNormalizedPageFromUpstream(page);

  const result = madaniPage(upstreamPage);
  if (PERSIST_REMOTE_TO_LOCAL) {
    try {
      await writeLocalSourcePage(page, upstreamPage);
    } catch {
      // L’écriture locale est un confort de cache, pas une condition de succès.
    }
  }

  return result;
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
